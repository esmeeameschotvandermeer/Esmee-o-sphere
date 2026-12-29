'use strict';
// Breathe & calm: 8 guided tracks under the ＋ button. Pom takes you through them one step at a time,
// with a timer that moves on by itself, a gentle vibration at each new step, a breathing circle,
// and the steps read aloud by the phone's own voice (can be switched off).

/* ---------- The tracks ---------- */
// A step: [text, seconds] or { b: [in, hold, out, hold], n: rounds, say: text } for breathing along.
const CM_TRACKS = [
  { id: 'start', e: '🧭', t: 'Starting a task', sub: 'When you can\'t get going', steps: [
    ['Sit down. Put both feet on the floor, and feel them there.', 12],
    { b: [4, 0, 6, 0], n: 3, say: 'Breathe in for 4, and out for 6.' },
    ['Say to yourself: I don\'t have to finish it. I only have to start.', 14],
    ['Think of the very smallest first step, and say it out loud. For example: open the laptop. Or: put one plate in the sink.', 30],
    ['Picture yourself doing that one step. Only that one.', 18],
    { b: [4, 0, 6, 0], n: 2, say: 'Breathe in, and out slowly.' },
    ['Breathe in once more. On the out-breath, stand up and do that one step. Go.', 12],
  ] },
  { id: 'crave', e: '🌊', t: 'Riding a craving', sub: 'A craving is a wave, not a command', steps: [
    ['Notice the craving. Say to yourself: there is a craving for something. No judging. Just noticing.', 18],
    ['Where do you feel it? In your mouth, your stomach, your chest, your hands? Just look.', 28],
    ['How strong is it, from 1 to 10? Remember the number.', 14],
    ['Imagine the craving as a wave. It rises, it peaks, and it goes down again. You can ride it.', 22],
    { b: [4, 0, 6, 0], n: 5, say: 'Breathe out slowly. With every out-breath, the wave drops a little.' },
    ['Watch the wave. Is it still as high? Let it be there. It will pass.', 35],
    { b: [4, 0, 6, 0], n: 5, say: 'Breathe in, and out slowly.' },
    ['How strong is it now, from 1 to 10?', 14],
    ['Now choose what you need. Wait a little longer, drink a glass of water, or have it on a plate, sitting down, and enjoy it. All three are fine.', 24],
  ] },
  { id: 'eat', e: '🍽️', t: 'Before you eat', sub: 'A short body check', steps: [
    ['Put your hand on your stomach.', 8],
    { b: [4, 0, 4, 0], n: 3, say: 'Breathe in and out, calmly.' },
    ['Ask yourself: how hungry am I, from 1 to 5?', 18],
    ['Ask yourself: what do I actually need? Food, rest, comfort, or a break?', 22],
    ['If it is food: eat it sitting down, and taste the first three bites properly. Enjoy your meal.', 16],
  ] },
  { id: 'box', e: '🟦', t: 'Box breathing', sub: 'For stress or a busy head', steps: [
    ['Box breathing. In for 4, hold for 4, out for 4, hold for 4. Picture drawing a square, one side for each step. If holding feels uncomfortable, just breathe in and out slowly instead.', 16],
    { b: [4, 4, 4, 4], n: 12, say: 'Let\'s begin.' },
    ['Well done. Let your breath go back to normal.', 10],
  ] },
  { id: 'ground', e: '🔥', t: 'Overwhelm: 5-4-3-2-1', sub: 'When everything is too much at once', steps: [
    ['Everything is a lot right now. That\'s okay. We\'ll slow down together.', 10],
    { b: [4, 0, 6, 0], n: 2, say: 'Breathe in, and out slowly.' },
    ['Look around you. Name 5 things you can see.', 32],
    ['Name 4 things you can feel. The chair, your clothes, the floor under your feet.', 28],
    ['Name 3 things you can hear.', 24],
    ['Name 2 things you can smell.', 20],
    ['Name 1 thing you can taste.', 14],
    ['Breathe out long, once, and say: right now, I am here, and that is enough.', 14],
  ] },
  { id: 'sleep', e: '🌙', t: 'Winding down for sleep', sub: 'A slow body scan', steps: [
    ['Lie down and make yourself comfortable. Let your breath slow down, a little longer out than in.', 14],
    { b: [4, 0, 7, 0], n: 3, say: 'Breathe in, and out, slowly.' },
    ...['your feet', 'your calves', 'your knees', 'your thighs', 'your belly'].map(p => [`Bring your attention to ${p}. Say silently: soft. Let ${p === 'your belly' ? 'it' : 'them'} get a little heavier.`, 34]),
    ['Thoughts will come. That\'s normal. Notice them, say: thinking, and go back to your body.', 18],
    ...['your chest', 'your hands', 'your arms', 'your shoulders', 'your neck', 'your jaw', 'your forehead'].map(p => [`Now ${p}. Soft. Let ${/hands|arms|shoulders/.test(p) ? 'them' : 'it'} get a little heavier.`, 34]),
    ['Your whole body is soft and heavy now. If you are still awake, start again at your feet. Sleep well.', 18],
  ] },
  { id: 'kind', e: '💛', t: 'Being kind to yourself', sub: 'When something didn\'t work out', steps: [
    ['Put a hand on your chest. Feel it rise and fall.', 12],
    { b: [4, 0, 6, 0], n: 3, say: 'Breathe in, and out slowly.' },
    ['Say to yourself: this is hard right now.', 22],
    ['And then: lots of people struggle with this. I am not alone.', 26],
    ['Think of a good friend in your place. What would you say to them? Take your time.', 55],
    ['Now say those same words to yourself.', 38],
    { b: [4, 0, 6, 0], n: 2, say: 'Breathe in, and out.' },
    ['Choose one small, kind thing for the next hour. A glass of water, a short walk, or some rest.', 24],
  ] },
  { id: 'energy', e: '⚡', t: 'Recharging', sub: 'An energy pause during the day', steps: [
    ['Stand up and stretch your arms up high. Reach for the ceiling.', 14],
    { b: [4, 0, 6, 0], n: 3, say: 'Breathe in through your nose, and out through your mouth, with a sigh.' },
    ['Roll your shoulders back, slowly. Five times.', 20],
    ['Look out of a window, or at something far away. Just look, for half a minute.', 30],
    ['Shake out your hands and your arms.', 10],
    ['Ask yourself: what is my next step? Then go, and start it.', 14],
  ] },
].map(tr => ({ ...tr, steps: tr.steps.map(s => Array.isArray(s) ? { say: s[0], s: s[1] } : s) }));
const cmSayTime = t => Math.max(3, Math.round(String(t).split(/\s+/).length * 0.42 + 1)); // seconds to read it aloud
const cmStepSecs = s => s.b ? cmSayTime(s.say) + s.n * s.b.reduce((a, x) => a + x, 0) : s.s;
const cmMins = tr => Math.max(1, Math.round(tr.steps.reduce((a, s) => a + cmStepSecs(s), 0) / 60));
// Movement sessions (move.js) play in the same player; their ids start with mv:.
const cmTrack = id => CM_TRACKS.find(x => x.id === id) || (typeof mvTrack === 'function' ? mvTrack(id) : null);

/* ---------- Settings on this phone ---------- */
const CML = (() => { try { return JSON.parse(localStorage.getItem('rhythm.calm')) || {}; } catch (_) { return {}; } })();
if (CML.voice == null) CML.voice = true;
CML.done = CML.done || {};
const cmSaveL = () => { try { localStorage.setItem('rhythm.calm', JSON.stringify(CML)); } catch (_) {} };

/* ---------- Voice, vibration, screen on ---------- */
function cmSpeak(text) {
  if (!CML.voice || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 0.88; u.pitch = 1; u.lang = 'en-GB';
    const vs = speechSynthesis.getVoices(), v = vs.find(x => /^en-GB/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang)); if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (_) {}
}
const cmHush = () => { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (_) {} };
const cmBuzz = p => { try { if (typeof fxVib === 'function') fxVib(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (_) {} };
let cmLock = null;
async function cmAwake(on) { try { if (on && 'wakeLock' in navigator && !cmLock && !document.hidden) { cmLock = await navigator.wakeLock.request('screen'); cmLock.addEventListener('release', () => { cmLock = null; }); } else if (!on && cmLock) { const l = cmLock; cmLock = null; await l.release(); } } catch (_) { cmLock = null; } }

/* ---------- The player ---------- */
// ui.cm = { id, i: step, ph: -1 for the spoken intro of a breathing step, else 0..3, r: round, end: time, left: when paused, done }
const CM_PH = ['Breathe in', 'Hold', 'Breathe out', 'Hold'];
let cmTimer = null;
function cmStart(id) {
  const tr = cmTrack(id); if (!tr) return;
  if (sheet) closeSheet();
  ui.cm = { id, i: 0, ph: null, r: 0, end: 0, left: null, done: false };
  openSheet({ kind: 'cm-play' }); cmAwake(true); cmEnter();
  clearInterval(cmTimer); cmTimer = setInterval(cmTick, 200);
}
function cmStop() { clearInterval(cmTimer); cmTimer = null; cmHush(); cmAwake(false); ui.cm = null; }
// Enter the current step or breathing phase: set its end, say it, buzz, draw.
function cmEnter() {
  const c = ui.cm, tr = cmTrack(c.id), s = tr.steps[c.i], now = Date.now();
  if (!s) { c.done = true; c.end = 0; CML.done[c.id] = (CML.done[c.id] || 0) + 1; cmSaveL(); if (tr.mv) mvDone(c.id); cmBuzz([120, 80, 120]); cmSpeak('Well done.'); cmAwake(false); cmDraw(true); return; }
  if (s.b) {
    if (c.ph == null) { c.ph = -1; c.r = 0; c.end = now + cmSayTime(s.say) * 1000; cmSpeak(s.say); cmBuzz(60); }
    else { c.end = now + s.b[c.ph] * 1000; cmSpeak(CM_PH[c.ph].replace('Breathe ', '')); cmBuzz(30); }
  } else { c.ph = null; c.end = now + s.s * 1000; cmSpeak(s.say); cmBuzz(60); }
  cmDraw(true);
}
function cmNext() {
  const c = ui.cm, s = cmTrack(c.id).steps[c.i];
  if (s && s.b) {
    // Next breathing phase, skipping phases of 0 seconds; after the last one, the next round or the next step.
    let ph = c.ph, r = c.r;
    do { ph++; if (ph > 3) { ph = 0; r++; } } while (r < s.n && s.b[ph] === 0);
    if (c.ph === -1) { ph = s.b.findIndex(x => x > 0); r = 0; }
    if (r < s.n) { c.ph = ph; c.r = r; return cmEnter(); }
  }
  c.i++; c.ph = null; c.r = 0; cmEnter();
}
function cmTick() {
  const c = ui.cm; if (!c || !sheet || sheet.kind !== 'cm-play') { cmStop(); return; }
  if (c.done || c.left != null) return;
  if (Date.now() >= c.end) cmNext(); else cmDraw(false);
}
// Draw the player. A full draw on a new step; otherwise only the seconds left and the progress bar.
function cmDraw(full) {
  if (!sheet || sheet.kind !== 'cm-play') return;
  if (full) { renderSheet(); }
  const c = ui.cm; if (!c || c.done) return;
  const left = Math.max(0, Math.ceil(((c.left != null ? c.left : c.end - Date.now())) / 1000)), el = $('#cm-left'); if (el) el.textContent = left > 0 ? `${left}` : '';
  if (full) { const ci = $('#cm-circle'), s = cmTrack(c.id).steps[c.i];
    if (ci && s && s.b && c.ph != null && c.ph >= 0) { const sec = s.b[c.ph]; ci.style.transition = c.left != null ? 'none' : `transform ${sec}s ease-in-out`;
      requestAnimationFrame(() => requestAnimationFrame(() => { ci.style.transform = `scale(${c.ph === 0 ? 1 : c.ph === 2 ? 0.55 : c.ph === 1 ? 1 : 0.55})`; })); } }
}
function cmPlaySheet() {
  const c = ui.cm; if (!c) return ['', '', ''];
  const tr = cmTrack(c.id), s = tr.steps[c.i], n = tr.steps.length;
  const dots = `<div class="cm-dots" aria-hidden="true">${tr.steps.map((_, j) => `<i class="${j < c.i || c.done ? 'on' : j === c.i ? 'now' : ''}"></i>`).join('')}</div>`;
  const voice = `<button class="btn sm soft" data-act="cm-voice" aria-pressed="${CML.voice}">${CML.voice ? '🔊 Voice on' : '🔇 Voice off'}</button>`;
  if (c.done && tr.mv) return [`${tr.e} ${esc(tr.t)}`, `${dots}<div class="cm-done"><span class="cm-pom" aria-hidden="true">🐾</span><h3>You moved 💛</h3><p>${cmMins(tr)} minute${cmMins(tr) > 1 ? 's' : ''}, saved in Move. ${tr.mv.kind === 'boost' ? 'On a hard day, that is a real win.' : 'Notice how your body feels now.'}</p></div>`,
    '<button class="btn primary" data-act="close">Close</button>'];
  if (c.done) return [`${tr.e} ${esc(tr.t)}`, `${dots}<div class="cm-done"><span class="cm-pom" aria-hidden="true">🐾</span><h3>Well done 💛</h3><p>You took ${cmMins(tr)} minute${cmMins(tr) > 1 ? 's' : ''} for yourself. That counts.</p></div>`,
    '<button class="btn primary" data-act="cm-open">🧘 Another one</button><button class="btn" data-act="close">Close</button>'];
  let body;
  if (s.b && c.ph != null && c.ph >= 0) {
    const pat = s.b.filter(x => x > 0).join('–');
    body = `<div class="cm-breathe"><div class="cm-circle-wrap"><div id="cm-circle" class="cm-circle" style="transform:scale(${c.ph === 1 ? 1 : c.ph === 3 ? 0.55 : c.ph === 0 ? 0.55 : 1})"></div><div class="cm-ph"><b>${CM_PH[c.ph]}</b><span id="cm-left"></span></div></div>
      <p class="cm-round">Round ${c.r + 1} of ${s.n} · ${pat}</p></div>`;
  } else body = `${s.fig ? `<div class="mv-fig-big">${mvFig(s.fig, s.gentle)}</div>` : ''}<p class="cm-say ${s.fig ? 'mv' : ''}">${esc(s.b ? s.say : s.say)}</p><p class="cm-left-row"><span id="cm-left"></span></p>`;
  const paused = c.left != null;
  return [`${tr.e} ${esc(tr.t)}`, `${dots}<p class="cm-step">Step ${c.i + 1} of ${n}</p>${body}`,
    `<button class="btn primary" data-act="cm-pause">${paused ? '▶ Go on' : '⏸ Pause'}</button><button class="btn" data-act="cm-skip">⏭ Next</button>${voice}`];
}
// Suggested now: after a craving the craving wave; near a meal the body check; else by the time of day.
function cmSuggest() {
  const d = state.days[keyOf(today())] || {}, now = nowMin(), h = Math.floor(now / 60), near = (at, m) => { const x = toMin(at); return x != null && now - x >= 0 && now - x <= m; };
  if ((d.pauses || []).some(p => near(p.at, 60))) return ['crave', 'you just had a craving'];
  if (activeMeals(d).some(m => m.on && !(d.meals && d.meals[m.id]) && Math.abs(toMin(m.time) - now) <= 30)) return ['eat', 'a meal is coming up'];
  if (h >= 21 || h < 4) return ['sleep', 'it\'s nearly bedtime'];
  if (h < 11) return ['start', 'a good way to start the day'];
  if (h >= 14 && h < 17) return ['energy', 'the afternoon dip'];
  return ['box', 'for a busy head'];
}
function cmListSheet() {
  const [sid, why] = cmSuggest(), st = CM_TRACKS.find(x => x.id === sid);
  return ['🧘 Breathe & calm', `<p class="muted" style="margin:0 0 10px">Pom guides you step by step. Your phone vibrates gently at each new step${CML.voice ? ' and reads it aloud' : ''}.</p>
    ${st ? `<button class="cm-sug" data-act="cm-start" data-v="${st.id}"><small>Suggested now · ${esc(why)}</small><span><span class="cm-e">${st.e}</span><b>${esc(st.t)}</b><em>▶ ${cmMins(st)} min</em></span></button><p class="fx-lab" style="margin:12px 0 6px">All exercises</p>` : ''}
    <ul class="cm-list">${CM_TRACKS.map(tr => `<li><button data-act="cm-start" data-v="${tr.id}"><span class="cm-e">${tr.e}</span><span class="cm-t"><b>${esc(tr.t)}</b><small>${esc(tr.sub)} · ${cmMins(tr)} min${CML.done[tr.id] ? ` · done ${CML.done[tr.id]}×` : ''}</small></span><span class="cm-go">▶</span></button></li>`).join('')}</ul>`,
    `<button class="btn soft" data-act="cm-voice" aria-pressed="${CML.voice}">${CML.voice ? '🔊 Read aloud: on' : '🔇 Read aloud: off'}</button><button class="btn" data-act="close">Close</button>`];
}
function cmSheet() { return sheet.kind === 'cm-play' ? cmPlaySheet() : cmListSheet(); }

document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="cm-"]'); if (!t) return;
  switch (t.dataset.act) {
    case 'cm-open': cmStop(); if (sheet) closeSheet(); openSheet({ kind: 'cm-list' }); break;
    case 'cm-start': cmStart(t.dataset.v); break;
    case 'cm-pause': { const c = ui.cm; if (!c) break;
      if (c.left == null) { c.left = Math.max(0, c.end - Date.now()); cmHush(); cmAwake(false); }
      else { c.end = Date.now() + c.left; c.left = null; cmAwake(true); }
      cmDraw(true); break; }
    case 'cm-skip': if (ui.cm && !ui.cm.done) { const c = ui.cm; c.left = null; c.i++; c.ph = null; c.r = 0; cmEnter(); } break;
    case 'cm-voice': CML.voice = !CML.voice; cmSaveL(); if (!CML.voice) cmHush(); renderSheet(); break;
  }
});
// Voices load late on some phones.
try { if ('speechSynthesis' in window) speechSynthesis.getVoices(); } catch (_) {}
