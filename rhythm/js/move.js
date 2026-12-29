'use strict';
// Movement plan: a week rhythm that adapts to your spoons, walks and your own routes, and short home
// sessions without any equipment, guided by Pom in the Breathe & calm player. Anything you do counts;
// a rest day is part of the plan, and nothing is ever "missed".

/* ---------- Exercises: no equipment, only the floor, a chair and a wall ---------- */
// n: name, how: the normal version, easy: a sitting or lying version for dizzy or low-spoon days (null: already gentle).
const MV_EX = {
  ankle: { n: 'Ankle pumps', how: 'Lying or sitting, point your toes away, then pull them up towards you. Slowly, again and again. This gets your blood moving.', easy: null },
  belly: { n: 'Belly breathing', how: 'Lie on your back, one hand on your belly. Breathe in through your nose so your hand rises, and out slowly through your mouth.', easy: null },
  knees: { n: 'Knees side to side', how: 'Lie on your back with your knees bent and feet on the bed or floor. Let both knees fall slowly to one side, then to the other.', easy: null },
  reachup: { n: 'Long stretch', how: 'Stretch your arms above your head and your legs long. Make yourself as long as you can, then relax. Do it again.', easy: null },
  march: { n: 'Seated march', how: 'Sit up tall on a chair. Lift one knee, then the other, as if you are walking. Swing your arms along.', easy: null },
  shoulder: { n: 'Shoulder rolls', how: 'Roll your shoulders up, back and down, slowly. Then make small circles with your arms.', easy: null },
  reach: { n: 'Side reach', how: 'Sitting or standing, reach one arm up and over to the side, then the other. Breathe out as you reach.', easy: null },
  neck: { n: 'Gentle neck', how: 'Let your right ear move towards your right shoulder. Breathe. Then the left side. Slowly, no circles.', easy: null },
  heel: { n: 'Heel raises', how: 'Stand behind a chair and hold it. Rise up onto your toes, and lower slowly. Your calf muscles pump the blood back up.', easy: 'Sit on a chair. Lift your heels up, keeping your toes on the floor, and lower them. Again and again.' },
  sitstand: { n: 'Sit to stand', how: 'Sit on the front of a chair. Stand up slowly, then sit down slowly. Use your hands if you like. Take your time.', easy: 'Stay seated. Press your feet into the floor and squeeze your thigh muscles for 5 seconds, then relax. Repeat.' },
  wallpush: { n: 'Wall push-ups', how: 'Stand an arm\'s length from a wall, hands on the wall at shoulder height. Bend your elbows to bring your chest to the wall, then push back.', easy: 'Sit up tall. Press your palms together in front of your chest for 5 seconds, then relax. Repeat.' },
  bridge: { n: 'Bridge', how: 'Lie on your back, knees bent, feet flat. Squeeze your bottom and lift your hips a little, then lower slowly.', easy: 'Lie on your back, knees bent. Just squeeze your bottom for 5 seconds without lifting, then relax.' },
  deadbug: { n: 'Dead bug', how: 'Lie on your back, arms up to the ceiling, knees bent above your hips. Slowly lower one arm behind you and the other leg, then swap.', easy: 'Lie on your back, knees bent, feet down. Slowly move one arm back over your head and return it, then the other arm.' },
  birddog: { n: 'Bird dog', how: 'On hands and knees, stretch one arm forward and the other leg back. Hold for a breath, then swap sides.', easy: 'Lie on your back. Slide one heel away along the floor until the leg is long, and back. Then the other leg.' },
  clam: { n: 'Clams', how: 'Lie on your side, knees bent. Keep your feet together and open your top knee like a shell, then close it. Halfway through, switch sides.', easy: null },
  catcow: { n: 'Cat and cow', how: 'On hands and knees, round your back up like a cat as you breathe out, then let your belly sink as you breathe in.', easy: 'Sit on a chair, hands on your knees. Round your back as you breathe out, then sit up tall and open your chest as you breathe in.' },
  child: { n: 'Child\'s pose', how: 'Kneel and sit back towards your heels, then fold forward and rest your arms and forehead on the floor. Breathe slowly.', easy: 'Sit on a chair and fold forward gently, letting your arms hang towards the floor. Come up slowly.' },
  hams: { n: 'Hamstring stretch', how: 'Lie on your back. Lift one leg and hold it behind the thigh, knee a little bent. Halfway through, switch legs.', easy: null },
  twist: { n: 'Lying twist', how: 'Lie on your back, arms out wide. Let your bent knees fall to one side and look the other way. Halfway through, switch.', easy: null },
  chest: { n: 'Chest opener', how: 'Clasp your hands behind your back, or hold the sides of a chair. Lift your chest and squeeze your shoulder blades together. Breathe.', easy: null },
  shake: { n: 'Shake it out', how: 'Shake out your hands, your arms and your legs. Loose and floppy. Let your breath go with a sigh.', easy: null },
};
const MV_INTRO = 'Drink a little water first. Move slowly when you get up. If you feel dizzy, sit or lie down: the gentle version is always fine.';
// Sessions: [exercise, seconds]. Rests come in between by themselves. g: these are already gentle.
const MV_SESSIONS = [
  { id: 'wake', kind: 'home', e: '🌞', t: 'Wake up your body', sub: 'A bit of everything', ex: [['ankle', 40], ['march', 50], ['shoulder', 45], ['sitstand', 60], ['wallpush', 60], ['heel', 50], ['catcow', 60], ['reach', 45], ['shake', 30]] },
  { id: 'strong', kind: 'home', e: '💪', t: 'Strong legs & back', sub: 'Gentle strength', ex: [['sitstand', 60], ['bridge', 55], ['wallpush', 55], ['heel', 50], ['birddog', 60], ['clam', 70], ['bridge', 50], ['twist', 60]] },
  { id: 'loose', kind: 'home', e: '🌿', t: 'Loosen up', sub: 'Stretching, mostly on the floor', ex: [['neck', 45], ['shoulder', 40], ['catcow', 55], ['child', 60], ['hams', 70], ['twist', 70], ['chest', 45], ['belly', 60]] },
  { id: 'b2', kind: 'boost', e: '🛏️', t: '2-minute energy boost', sub: 'Lying down, in bed is fine', g: true, ex: [['ankle', 25], ['belly', 25], ['knees', 25], ['reachup', 25]] },
  { id: 'b5', kind: 'boost', e: '🪑', t: '5-minute energy boost', sub: 'Sitting on a chair', g: true, ex: [['march', 50], ['shoulder', 40], ['reach', 40], ['neck', 45], ['ankle', 35], ['belly', 45]] },
  { id: 'b10', kind: 'boost', e: '⚡', t: '10-minute energy boost', sub: 'Lying, then sitting', g: true, ex: [['ankle', 40], ['belly', 50], ['knees', 50], ['bridge', 50], ['reachup', 35], ['march', 55], ['shoulder', 40], ['reach', 40], ['neck', 45], ['catcow', 50], ['heel', 50], ['shake', 30]] },
];
const mvSess = id => MV_SESSIONS.find(s => s.id === id) || null;
// A player track for the calm player. id: mv:<session>[:g] (g: the gentle versions).
function mvTrack(id) {
  const m = /^mv:(\w+)(:g)?$/.exec(String(id)); if (!m) return null;
  const s = mvSess(m[1]); if (!s) return null; const gentle = !!m[2] || !!s.g;
  const steps = [{ say: (s.g ? 'Get comfortable. ' : '') + MV_INTRO, s: s.kind === 'boost' ? 8 : 12 }];
  s.ex.forEach(([e, sec], i) => { const x = MV_EX[e]; steps.push({ say: `${x.n}. ${gentle && x.easy ? x.easy : x.how}`, s: sec, fig: e, gentle }); if (i < s.ex.length - 1) steps.push({ say: 'Rest. Breathe out slowly.', s: s.kind === 'boost' ? 5 : 12 }); });
  steps.push({ say: s.kind === 'boost' ? 'Lie or sit still for a moment and notice your body. If you get up, do it slowly. Well done.' : 'Stand or sit still for a moment. Notice how your body feels now. Well done.', s: s.kind === 'boost' ? 8 : 12 });
  return { id, e: s.e, t: s.t + (gentle && !s.g ? ' (gentle)' : ''), sub: s.sub, steps, mv: s };
}
// Called by the player when a session is finished: it goes into Move.
function mvDone(id) {
  const tr = mvTrack(id); if (!tr) return;
  const d = dayOf(keyOf(today()), true); d.moves = d.moves || [];
  d.moves.push({ id: uid(), type: 'home', label: tr.mv.t, mins: cmMins(tr), at: nowHM(), feel: null });
  save(); render();
}

/* ---------- Walks and bike rides ---------- */
const MV_WALKS = ['A 10-minute loop around the block after lunch', 'A walk without your phone', 'A sky walk: look up at the clouds or the stars', 'A street you have never walked before',
  'Walk to the shop or the bakery instead of taking the car', 'Woods, dunes, a park or along the water', 'A walk with your partner', 'A sunset walk'];
const MV_BIKE = ['Do one errand by bike', 'Bike to the supermarket', 'A ride along the water or through the polder', 'Bike to a friend or to your parents'];
const mvRoutes = () => state.settings.move.routes;
function mvRoute(minMins, maxMins) {
  const L = mvRoutes().filter(r => r.mins >= (minMins || 0) && r.mins <= (maxMins || 999)); if (!L.length) return null;
  return L[(today().getDate() + L.length) % L.length];
}
const mvIdea = (L, k) => L[[...k].reduce((a, c) => a + c.charCodeAt(0), 0) % L.length];

/* ---------- The week plan ---------- */
// One thing a day. Friday (or your gym days) is the gym; Saturday the longer walk or a ride; Sunday is rest.
// On other weekdays a home session and a walk take turns, and when your gym minimum isn't reached yet, the gym is the other option.
function mvGymWeek(mon) { let n = 0; for (let i = 0; i < 7; i++) for (const m of (state.days[keyOf(addDays(mon, i))] || {}).moves || []) if (m.type === 'sport') n++; return n; }
function mvPlanDay(dt) {
  const S = state.settings, M = S.move, i = (dt.getDay() + 6) % 7, k = keyOf(dt), isT = k === keyOf(today()), d = state.days[k] || {};
  const low = isT && d.spoons > 0 && d.spoons <= 2;
  if (low) return { kind: 'boost', ico: '⚡', t: d.spoons === 1 ? '2-minute energy boost, in bed is fine' : '5-minute energy boost, sitting down', play: d.spoons === 1 ? 'b2' : 'b5', mins: d.spoons === 1 ? 2 : 5 };
  if (M.gymDays.includes(i)) return { kind: 'gym', ico: '🏋️', t: 'eGym', mins: 45 };
  if (i === 5) { const r = mvRoute(M.walkMins); return { kind: 'long', ico: '🚶', t: `Weekend walk, ${M.walkMins}+ min${r ? ` · ${r.n}` : ''}`, alt: '🚲 or a bike ride', mins: r ? r.mins : M.walkMins, route: r }; }
  if (i === 6) return { kind: 'rest', ico: '🌿', t: 'Rest day', alt: 'Loosen up, if you feel like it', play: 'loose' };
  const gymLeft = mvGymWeek(mondayOf(dt)) < M.sportMin;
  if (i % 2 === 0) { const s = MV_SESSIONS.filter(x => x.kind === 'home')[(Math.floor(dt.getDate() / 2)) % 3]; const mn = cmMins(mvTrack('mv:' + s.id)); return { kind: 'home', ico: '🏠', t: `${mn}-minute home session: ${s.t}`, play: s.id, mins: mn, alt: gymLeft ? '🏋️ or the eGym' : '' }; }
  const r = mvRoute(0, 20); return { kind: 'walk', ico: '🚶', t: `${r ? r.mins : 10}-minute walk after lunch${r ? ` · ${r.n}` : ''}`, mins: r ? r.mins : 10, route: r, alt: gymLeft ? '🏋️ or the eGym' : '' };
}
// Today's suggestion for Next up, while nothing has been moved yet, at a sensible time of day.
function mvQueueItem() {
  if (state.settings.move.plan === false) return null;
  const d = state.days[keyOf(today())] || {}; if ((d.moves || []).length) return null;
  const p = mvPlanDay(today()), now = nowMin(), lunch = toMin(mealDef('lunch').time) ?? 750;
  if (p.kind === 'rest' || now >= 21 * 60) return null;
  if (p.kind === 'walk' && now < lunch - 15) return null;
  if ((p.kind === 'home' || p.kind === 'long') && now < 9 * 60) return null;
  return { ref: 'mv:' + p.kind, t: p.t, ico: p.ico, src: `🏃 Your move plan${p.alt ? ` · ${p.alt}` : ''}`, play: p.play };
}
// ✓ on the plan: log it as done.
function mvLogPlan(kind) {
  const p = mvPlanDay(today()), d = dayOf(keyOf(today()), true); d.moves = d.moves || [];
  const m = { id: uid(), at: nowHM(), feel: null, ...(kind === 'gym' ? { type: 'sport', label: 'Gym', mins: 45 } : kind === 'bike' ? { type: 'bike', label: 'Bike ride', mins: 20 }
    : kind === 'walk' || kind === 'long' ? { type: 'walk', label: p.route ? p.route.n : 'Walk', mins: p.mins || 10 } : { type: 'home', label: (mvSess(p.play) || { t: 'Home session' }).t, mins: p.mins || 10 }) };
  d.moves.push(m); save();
  toast(kind === 'boost' ? '💛 You moved, on a hard day. That counts.' : `✓ ${m.label}. Well done for moving.`, { label: 'Undo', fn: () => { const dd = dayOf(keyOf(today()), true); dd.moves = (dd.moves || []).filter(x => x.id !== m.id); save(); render(); } });
}
const mvIco = m => m.type === 'walk' ? '🚶' : m.type === 'bike' ? '🚲' : m.type === 'home' ? '🏠' : m.label === 'Gym' ? '🏋️' : '🏃';

/* ---------- The Move page: this week, move with Pom, then folds ---------- */
// One card for the week: seven days with the plan's icon (✓ when you moved), and the chosen day's move below.
function mvWeekCard(mw, logged) {
  const S = state.settings, mon = mondayOf(today()), tk = keyOf(today()), pick = ui.mpDay && ui.mpDay >= keyOf(mon) && ui.mpDay <= keyOf(addDays(mon, 6)) ? ui.mpDay : tk;
  const days = Array.from({ length: 7 }, (_, i) => { const dt = addDays(mon, i), k = keyOf(dt), p = mvPlanDay(dt), ms = (state.days[k] || {}).moves || [];
    return `<button class="mp-dc ${ms.length ? 'did' : ''} ${k === tk ? 'today' : ''} ${k === pick ? 'pick' : ''}" data-act="mp-day" data-k="${k}" aria-pressed="${k === pick}" aria-label="${esc(dfmt(dt, { weekday: 'long' }))}: ${ms.length ? 'moved' : esc(p.t)}"><small>${esc(dfmt(dt, { weekday: 'narrow' }))}</small><span>${ms.length ? '✓' : p.ico}</span></button>`; }).join('');
  const dt = parseKey(pick), p = mvPlanDay(dt), ms = (state.days[pick] || {}).moves || [], isT = pick === tk;
  let body = `<div class="mp-pick"><small>${isT ? 'Today' : esc(dfmt(dt, { weekday: 'long' }))}</small>`;
  if (ms.length) body += `<b>✓ ${ms.map(m => `${mvIco(m)} ${esc(m.label)}${m.mins ? ` ${m.mins} min` : ''}`).join(', ')}</b>${isT ? '<em>You moved today. Anything else is a bonus.</em>' : ''}`;
  else body += `<b>${p.ico} ${esc(p.t)}</b>${p.alt ? `<em>${esc(p.alt)}</em>` : ''}`;
  body += '</div>';
  if (isT && !ms.length) body += p.kind === 'rest' ? '<div class="btn-row"><button class="btn" data-act="mp-prev" data-v="loose">🌿 Loosen up</button></div>'
    : `<div class="btn-row">${p.play ? `<button class="btn primary" data-act="cm-start" data-v="mv:${p.play}${ui.mvGentle ? ':g' : ''}">▶ Start with ${pomOn() ? esc(pomName()) : 'guidance'}</button>` : ''}<button class="btn ${p.play ? '' : 'primary'}" data-act="mp-did" data-v="${p.kind}">✓ Done${p.play ? '' : ` (${p.mins} min)`}</button>${p.kind === 'long' ? '<button class="btn" data-act="mp-did" data-v="bike">🚲 Biked</button>' : ''}</div>`;
  return `<section class="card mp-plan"><h2>This week <small>${mw.mins} min · sport ${mw.sport}× of ${S.move.sportMin}+${mw.walk ? ' · weekend walk ✓' : ''}</small></h2><div class="mp-days">${days}</div>${body}${logged}</section>`;
}
// Energy boosts as three buttons, the home sessions as rows that show what's in them first.
function mvPomCard() {
  const gentle = !!ui.mvGentle, B = MV_SESSIONS.filter(s => s.kind === 'boost'), H = MV_SESSIONS.filter(s => s.kind === 'home');
  return `<section class="card mp-pom"><h2>Move with ${pomOn() ? esc(pomName()) : 'guidance'} <small>no equipment</small></h2>
    <p class="fx-lab" style="margin:0 0 6px">⚡ Energy boost, for a hard day</p>
    <div class="mp-boosts">${B.map(s => `<button class="mp-b" data-act="cm-start" data-v="mv:${s.id}"><span>${s.e}</span><b>${cmMins(mvTrack('mv:' + s.id))} min</b><small>${esc(s.sub.replace(', in bed is fine', ''))}</small></button>`).join('')}</div>
    <p class="fx-lab" style="margin:12px 0 6px">🏠 Home sessions</p>
    ${H.map(s => `<button class="mp-sess" data-act="mp-prev" data-v="${s.id}"><span class="mp-e">${mvFig(s.ex[0][0], gentle, true)}</span><span><b>${s.e} ${esc(s.t)}</b><small>${esc(s.sub)} · ${cmMins(mvTrack('mv:' + s.id))} min · ${s.ex.length} exercises</small></span><span class="mp-go">›</span></button>`).join('')}
    <label class="toggle" style="margin-top:8px"><input type="checkbox" data-mp-gentle ${gentle ? 'checked' : ''}><span>🪑 Gentle versions<small>Sitting or lying instead of standing, for dizzy or low-energy days.</small></span></label></section>`;
}
// Before a session: what's in it, with a drawing of each exercise.
function mvPrevSheet() {
  const s = mvSess(sheet.id), gentle = !!ui.mvGentle && !s.g, seen = new Set();
  const rows = s.ex.filter(([e]) => !seen.has(e) && seen.add(e)).map(([e]) => { const x = MV_EX[e]; return `<li><span class="mp-th">${mvFig(e, gentle, true)}</span><span><b>${esc(x.n)}</b><small>${esc(gentle && x.easy ? x.easy : x.how)}</small></span></li>`; }).join('');
  return [`${s.e} ${esc(s.t)}`, `<p class="hint" style="margin:0 0 8px">${cmMins(mvTrack('mv:' + s.id))} minutes${gentle ? ', gentle versions' : ''}. ${pomOn() ? esc(pomName()) : 'The player'} tells you each step and when to switch.</p><ul class="mp-ex">${rows}</ul><p class="hint">${esc(MV_INTRO)}</p>`,
    `<span class="spacer"></span><button class="btn primary" data-act="cm-start" data-v="mv:${s.id}${gentle ? ':g' : ''}">▶ Start</button>`];
}
// From the ＋ wheel: today's move, a boost in two taps, or anything else.
function mvPlusSheet() {
  const p = mvPlanDay(today()), ms = (state.days[keyOf(today())] || {}).moves || [];
  const top = ms.length ? `<p class="mp-pick"><small>Today</small><b>✓ ${ms.map(m => `${mvIco(m)} ${esc(m.label)}`).join(', ')}</b><em>You moved today. Anything else is a bonus.</em></p>`
    : p.kind === 'rest' ? `<p class="mp-pick"><small>Today</small><b>🌿 Rest day</b><em>Resting is part of the plan.</em></p>`
    : `<div class="mp-pick"><small>Today's move</small><b>${p.ico} ${esc(p.t)}</b>${p.alt ? `<em>${esc(p.alt)}</em>` : ''}</div><div class="btn-row">${p.play ? `<button class="btn primary" data-act="cm-start" data-v="mv:${p.play}${ui.mvGentle ? ':g' : ''}">▶ Start</button>` : ''}<button class="btn ${p.play ? '' : 'primary'}" data-act="mp-did" data-v="${p.kind}">✓ Done</button></div>`;
  return ['🏃 Move', `${top}<p class="fx-lab" style="margin:14px 0 6px">⚡ Energy boost</p><div class="mp-boosts">${MV_SESSIONS.filter(s => s.kind === 'boost').map(s => `<button class="mp-b" data-act="cm-start" data-v="mv:${s.id}"><span>${s.e}</span><b>${cmMins(mvTrack('mv:' + s.id))} min</b></button>`).join('')}</div>
    <button class="btn block" data-act="move-log" style="margin-top:12px">🏃 I moved something else</button>`,
    '<button class="btn" data-act="mp-go">Go to Move ›</button><span class="spacer"></span><button class="btn primary" data-act="close">Close</button>'];
}
function mvSheet() { return sheet.kind === 'mp-prev' ? mvPrevSheet() : mvPlusSheet(); }
function mvWalksCard() {
  const tk = keyOf(today()), R = mvRoutes();
  const routes = R.length ? R.map(r => `<div class="mp-route"><span>🗺️</span><span class="mp-t"><b>${esc(r.n)}</b><small>${r.mins} min${r.tag ? ` · ${esc(r.tag)}` : ''}</small></span><button class="btn sm" data-act="mp-walked" data-id="${r.id}">✓ Walked</button><button class="linkish" data-act="mp-route-del" data-id="${r.id}" aria-label="Remove ${esc(r.n)}">✕</button></div>`).join('') : '<p class="hint" style="margin:0 0 6px">No routes yet. Add the walks you like, and Rhythm suggests them in your plan.</p>';
  return fold('mpwalks', '🚶 Walks & 🚲 bike rides', R.length ? plural(R.length, 'route') : 'ideas and your own routes', `<p class="fx-lab">Today's ideas</p><p style="margin:0 0 4px">🚶 ${esc(mvIdea(MV_WALKS, tk))}</p><p style="margin:0 0 10px">🚲 ${esc(mvIdea(MV_BIKE, tk))}</p>
    <p class="fx-lab">My routes</p>${routes}
    <div class="inline mp-add"><input class="input" id="mp-rn" maxlength="40" placeholder="Name, e.g. Park loop" aria-label="Route name"><select class="input" id="mp-rm" aria-label="Minutes">${[10, 15, 20, 30, 45, 60, 90].map(n => `<option value="${n}" ${n === 20 ? 'selected' : ''}>${n} min</option>`).join('')}</select><select class="input" id="mp-rt" aria-label="Kind"><option value="">kind</option><option>nature</option><option>with partner</option><option>to a shop</option><option>bike</option></select><button class="btn" data-act="mp-route-add">＋ Add</button></div>`, false);
}

/* ---------- Clicks ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="mp-"]'); if (!t) return;
  const M = state.settings.move;
  switch (t.dataset.act) {
    case 'mp-did': mvLogPlan(t.dataset.v); if (sheet && sheet.kind === 'mp') closeSheet(); render(); break;
    case 'mp-day': ui.mpDay = t.dataset.k; render(); break;
    case 'mp-prev': if (sheet) closeSheet(); openSheet({ kind: 'mp-prev', id: t.dataset.v }); break;
    case 'mp-plus': if (sheet) closeSheet(); openSheet({ kind: 'mp' }); break;
    case 'mp-go': if (sheet) closeSheet(); ui.view = 'move'; render(); window.scrollTo(0, 0); break;
    case 'mp-route-add': { const n = str(($('#mp-rn') || {}).value, 40); if (!n) { toast('Give the route a name first.'); break; }
      M.routes.push({ id: uid(), n, mins: clampInt(($('#mp-rm') || {}).value, 5, 300) || 20, tag: str(($('#mp-rt') || {}).value, 20) }); ui.fold.mpwalks = true; save(); render(); break; }
    case 'mp-route-del': { const r = M.routes.find(x => x.id === t.dataset.id); if (!r) break; M.routes = M.routes.filter(x => x !== r); save(); render();
      toast(`Removed ${r.n}`, { label: 'Undo', fn: () => { M.routes.push(r); save(); render(); } }); break; }
    case 'mp-walked': { const r = M.routes.find(x => x.id === t.dataset.id); if (!r) break; const d = dayOf(keyOf(today()), true); d.moves = d.moves || [];
      d.moves.push({ id: uid(), type: r.tag === 'bike' ? 'bike' : 'walk', label: r.n, mins: r.mins, at: nowHM(), feel: null }); save(); render(); toast(`✓ ${r.n}. Lovely.`); break; }
    case 'mp-gym-day': { const i = Number(t.dataset.v); M.gymDays = M.gymDays.includes(i) ? M.gymDays.filter(x => x !== i) : [...M.gymDays, i].sort(); save(); render(); break; }
  }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-mp-gentle]')) { ui.mvGentle = e.target.checked; render(); }
});
