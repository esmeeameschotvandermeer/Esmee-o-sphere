'use strict';
/* ---------- Redesign step 1: Pom's living scene, the ＋ ring, Journey, Pom tab, morning ritual ---------- */
function skyPhase() { const h = new Date().getHours(); return h >= 5 && h < 9 ? 'dawn' : h >= 9 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night'; }
function wxKind(c) { return c == null ? null : c <= 1 ? 'clear' : c <= 3 ? 'cloud' : c <= 48 ? 'fog' : c <= 67 || (c >= 80 && c <= 82) ? 'rain' : c <= 77 || (c >= 85 && c <= 86) ? 'snow' : 'storm'; }
function rainbowFor(wk, season, ph) {
  // near = 0 (far away) .. 1 (right in front of you)
  let near = { rain: .95, storm: .85, clear: .7, cloud: .45, snow: .3, fog: .2 }[wk || 'clear'];
  near += { winter: -.15, spring: .1, summer: .1, autumn: 0 }[season];
  if (ph === 'night') near -= .2;
  near = Math.max(.1, Math.min(1, near));
  const w = Math.round(85 + near * 85), top = Math.round(150 - near * 110), op = (ph === 'night' ? .22 : .25 + near * .5).toFixed(2), blur = near < .35 ? 1.5 : 0;
  const style = `--rb-w:${w}%;--rb-top:${top}px;--rb-op:${op};--rb-blur:${blur}px`;
  const twin = wk === 'rain' || wk === 'storm' ? `<span class="rbow twin" aria-hidden="true" style="${style}"></span>` : '';
  return `<span class="rbow" aria-hidden="true" style="${style}" title="${near > .8 ? 'A rainbow right here' : near < .35 ? 'A rainbow far away' : 'A rainbow'}"></span>${twin}`;
}
function sceneCard(k, d) {
  // A past day shows a daytime sky for that date, a short look back and a way home to today.
  const isT = k === keyOf(today()), dt = parseKey(k), { g } = dayGlow(k), ph = isT ? skyPhase() : 'day', w = state.wx && state.wx[k], wk = w ? wxKind(w.c) : null;
  const n = isT ? nextThing(d) : { t: g >= GLOW_FULL ? `A full day. ${pomOn() ? `${pomName()} glowed all the way.` : 'Lovely.'}` : hasData(d) ? `Looking back at this day.${pomOn() ? ` ${pomName()} remembers it.` : ''}` : 'Nothing was logged this day. You can still add it below.', b: ['day-today', 'Back to today'] };
  const hr = new Date().getHours(), mood = g >= GLOW_FULL ? 'joy' : isT && ph === 'night' && (hr >= 23 || hr < 6) ? 'sleep' : g >= GLOW_ADV ? 'joy' : '';
  const ev = yarnEvents(k, d), hasYarn = ev.cis.length + ev.marks.length >= 1;

  let btn = n.b ? `<button class="btn primary sm" data-act="${n.b[0]}"${n.b[2] ? ` data-fold="${n.b[2]}"` : ''}${n.b[3] ? ` data-slot="${n.b[3]}"` : ''}>${n.b[1]}</button>` : '';
  // Sleep lives in one place: the morning question here also has "I'm awake".
  if (isT && n.b && n.b[0] === 'gp-open' && awakeDue()) btn = `<span class="sc-btns">${sleepQuick()}${btn}</span>`;
  const sp = isT && typeof spoonsOf === 'function' ? spoonsOf(k) : 0, spoon = sp && !ui.spoonEdit ? `<button class="sc-spoon ${sp <= 2 ? 'low' : ''}" data-act="nx-spoon-edit" aria-label="${sp} spoons today${sp <= 2 ? ', a gentle day that counts as enough' : ''}. Change">🥄 ${sp}${sp <= 2 ? ' 💛' : ''}</button>` : '';
  const fx = wk === 'rain' || wk === 'storm' ? `<div class="fx rain">${'<i></i>'.repeat(26)}</div>` : wk === 'snow' ? `<div class="fx snow">${'<i></i>'.repeat(22)}</div>` : '';
  const clouds = wk === 'cloud' || wk === 'rain' || wk === 'storm' || wk === 'fog' ? '<span class="cloud c1"></span><span class="cloud c2"></span><span class="cloud c3"></span>' : '<span class="cloud c1 thin"></span>';
  const stars = ph === 'night' || ph === 'dusk' ? `<div class="stars">${Array.from({ length: 24 }, (_, i) => `<i style="left:${(i * 53) % 98}%;top:${(i * 37) % 55 + 3}%;animation-delay:${(i % 5) * .6}s"></i>`).join('')}</div>` : '';
  const mq = moodSkyQuad(d);
  const mo = dt.getMonth(), season = mo === 11 || mo <= 1 ? 'winter' : mo <= 4 ? 'spring' : mo <= 7 ? 'summer' : 'autumn';
  const sdeco = { winter: ['❄', 16, '🧣'], spring: ['🌸', 12, '🌷'], summer: ['✦', 8, '🕶️'], autumn: ['🍂', 12, '🍁'] }[season];
  const seasonFx = wk === 'snow' || wk === 'rain' || wk === 'storm' ? '' : `<div class="season ${season}" aria-hidden="true">${Array.from({ length: sdeco[1] }, (_, i) => `<i style="left:${(i * 61) % 97}%;animation-delay:${(i * 0.9) % 7}s;animation-duration:${7 + (i % 4)}s">${sdeco[0]}</i>`).join('')}</div>`;
  return `<section class="scene ${ph} ${wk || ''} ${mq ? 'mood-' + mq : ''} s-${season}">${seasonFx}
    ${mq ? `<div class="mood-tint" style="--mt:${QUAD[mq][2]}" title="${MOOD_SKY[mq]}"></div>` : ''}${stars}${rainbowFor(wk, season, ph)}<span class="${ph === 'night' ? 'moon' : 'sun'}"></span>${clouds}${fx}${wk === 'fog' ? '<div class="fog"></div>' : ''}
    <div class="sc-top"><span><button class="sc-prev" data-act="day-prev" aria-label="Previous day">‹</button>${esc(dfmt(dt, { weekday: 'short', day: 'numeric', month: 'short', year: dt.getFullYear() === today().getFullYear() ? undefined : 'numeric' }))}${isT ? '' : '<button class="sc-prev" data-act="day-next" aria-label="Next day">›</button>'}${w ? ` · ${WX_ICON(w.c)} ${w.t}°` : ''}${spoon}</span><button class="sc-glow" data-act="how-pom" aria-label="How ${esc(pomName())} grows">${g >= GLOW_FULL ? `✨ ${esc(pomName())} is glowing` : `✨ glow ${g} of ${GLOW_FULL}`}</button></div>
    <div class="sc-bubble"><span>${isT ? '' : `<small class="sc-hi">${esc(dfmt(dt, { weekday: 'long' }))}</small>`}${esc(n.t)}</span>${btn}</div>
    <div class="hill h1"></div><div class="hill h2"></div>
    ${pomOn() ? `<button class="sc-pom ${isT && visitorToday() ? 'with-guest' : ''}" data-act="nav" data-view="pom" aria-label="${esc(pomName())}">${pomSvg(92, mood)}${pomOutfitHtml(season, wk, w)}</button>` : ''}${isT && pomOn() && visitorToday() ? `<div class="sc-guest" title="${esc(state.visitor.n)} is visiting">${pomSvg(70, 'joy', { guest: true, cols: state.visitor.cols })}${hasData(d) ? '<span class="sc-five">🙌</span>' : '<span class="sc-heart">💞</span>'}<small>${esc(state.visitor.n)}</small></div>` : ''}

  </section>`;
}

// The day as a ring of yarn around Pom: from wake-up (top) round to bedtime. The thread is spun up to now, and
// everything you logged sits on it as a bead. No numbers.
function enoughCard(d) {
  if (d.enough) return `<div class="enough on"><span>💛</span><div><b>Getting through today counts.</b><small>Nothing else needed. Rest when you can.</small></div><button class="btn sm" data-act="enough">Undo</button></div>`;
  return `<button class="enough" data-act="enough"><span>😮‍💨</span><div><b>Hard day?</b><small>Tap here and today counts as enough.</small></div></button>`;
}
// What you usually log within 90 minutes of this time, over the last 30 days.
function plusRing() {
  const cur = cb ? currentProject() : null;
  // Always in this order, so a button stays where your thumb expects it.
  const items = [['plus-food', '🍽️', 'Food'], ['plus-todo', '🧠', 'To-do'], ['gf-go', '🌱', 'Good thing'], ['checkin', '💭', 'Mood'], ['pause', '🌊', 'Craving'], ['mp-plus', '🏃', 'Move'], ...(sleepingNow() || awakeDue() ? [['awake-now', '🌅', 'I\'m awake']] : bedDue() ? [['sleep-now', '🌙', 'Going to sleep']] : []), ['gp-open', '😴', 'Sleep & body'], ...(state.settings.share.on ? [['share', '💬', 'Share']] : [])];
  // Spread the buttons over an arc around Breathe & calm: a half circle for a few, a wider arc when there are many, so they never overlap.
  const n = items.length, size = n > 7 ? 64 : 70, R = Math.max(120, Math.min(150, Math.round((window.innerWidth || 400) / 2 - size / 2 - 6))), span = Math.min(1.32 * Math.PI, Math.max(Math.PI, (size + 8) * (n - 1) / R)), a0 = 1.5 * Math.PI - span / 2;
  return `<div id="plus-root" class="plus-root" data-act="plus-close"><div class="plus-ring">${items.map(([a, e, l, x], i) => { const ang = a0 + (n > 1 ? span * i / (n - 1) : span / 2); return `<button class="ri ${a === 'pause' ? 'calm' : ''} ${size < 70 ? 'sm' : ''}" data-act="${a}" ${x || ''} style="left:calc(50% + ${Math.round(R * Math.cos(ang) - size / 2)}px);top:${Math.round(152 + R * Math.sin(ang) - size / 2 + 35)}px;animation-delay:${i * 40}ms"><span>${e}</span>${l}</button>`; }).join('')}<button class="plus-calm" data-act="cm-open"><span>🧘</span>Breathe &amp; calm</button></div><p class="plus-q">What happened?</p><div class="plus-go"><small>Go to</small><button data-act="nav" data-view="journey" data-group="journey"><span aria-hidden="true">🗺️</span>Journey</button>${pomOn() ? `<button data-act="nav" data-view="pom"><span aria-hidden="true">🏝️</span>${esc(pomName())}</button>` : ''}</div></div>`;
}
// The meal that's due now: the planned meal not logged yet whose time is nearest (within 2 hours), else something in between.
function plusFoodSlot() {
  const d = state.days[keyOf(today())] || {}, now = nowMin();
  const c = activeMeals(d).filter(m => m.on && !(d.meals && d.meals[m.id])).map(m => [m.id, Math.abs(toMin(m.time) - now)]).filter(x => x[1] <= 120).sort((a, b) => a[1] - b[1]);
  return c.length ? c[0][0] : 'extra';
}
function openPlus() { closePlus(); document.body.insertAdjacentHTML('beforeend', plusRing()); requestAnimationFrame(() => { const r = $('#plus-root'); if (r) r.classList.add('open'); }); }
function closePlus() { const r = $('#plus-root'); if (r) r.remove(); }
// Journey is one scroll: this week, this month, and (once there are 3 months of data) the year.
function kindCounts(pre, title) { return memo('kc' + pre + title, () => kindCounts0(pre, title)); }
function kindCounts0(pre, title) {
  const mk = pre || keyOf(today()).slice(0, 7), days = Object.entries(state.days).filter(([k]) => k.startsWith(mk)).map(([, d]) => d);
  const c = { pauses: days.reduce((a, d) => a + (d.pauses || []).length, 0), checkins: days.reduce((a, d) => a + (d.checkins || []).length, 0), moved: days.filter(d => (d.moves || []).length).length, slept: days.filter(d => d.sleep && d.sleep.h >= 7).length, meals: days.reduce((a, d) => a + eatsOf(d).length, 0), enough: days.filter(d => d.enough).length };
  const line = [[c.meals, '🍽️', 'meals looked after'], [c.checkins, '💭', 'times you checked in with yourself'], [c.pauses, '🌊', 'times you paused for an urge'], [c.moved, '🏃', 'days you moved'], [c.slept, '😴', 'nights of 7 hours or more'], [c.enough, '💛', 'hard days you got through']].filter(x => x[0]);
  if (pre && pre.length === 4) { // the year: a few more numbers
    const yk = Object.keys(state.days).filter(k => k.startsWith(pre)), sl = days.map(d => d.sleep && d.sleep.h).filter(h => h > 0);
    const cd = cb && cb.days ? Object.keys(cb.days).filter(k => k.startsWith(pre) && (cb.days[k].projects || []).length).length : 0;
    const fin = cb && Array.isArray(cb.projects) ? cb.projects.filter(x => x.status === 'done' && (x.endDate || '').startsWith(pre)).length : 0;
    const mins = days.reduce((a, d) => a + (d.moves || []).reduce((b, m) => b + (m.mins || 0), 0), 0);
    line.unshift([yk.length, '📅', 'days with something logged']);
    if (sl.length) line.push([fmtH(Math.round(sl.reduce((a, b) => a + b, 0) / sl.length * 2) / 2), '🌙', 'of sleep on an average night']);
    if (mins) line.push([fmt(Math.round(mins / 60)) + 'h', '⏱️', 'of moving in total']);
    if (cd) line.push([cd, '🧶', 'days you crafted']);
    if (fin) line.push([fin, '⭐', fin === 1 ? 'project finished' : 'projects finished']);
    const fc = {}; days.forEach(d => (d.checkins || []).forEach(c => (c.emotions || []).forEach(w => { fc[w] = (fc[w] || 0) + 1; })));
    const top = Object.entries(fc).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
    const nk = line.filter(x => x[0]).length;
    return `<details class="card kind-counts kc-fold" ${ui.kcOpen ? 'open' : ''}><summary data-act="kc-toggle"><b>🌷 ${pre}, gently counted</b><small>${nk ? plural(nk, 'count') + ' · tap to open' : 'nothing yet'}</small></summary>${line.filter(x => x[0]).length ? line.filter(x => x[0]).map(([n, e, l]) => `<div class="kc"><span>${e}</span><b>${n}</b><small>${l}</small></div>`).join('') + (top.length ? `<p class="hint">Feelings you named most: ${top.map(esc).join(', ')}.</p>` : '') + '<p class="hint">Only what you did. Nothing here can go down or break.</p>' : '<p class="muted">Nothing logged in this year yet.</p>'}</details>`;
  }
  return `<section class="card kind-counts"><h2>🌷 ${title || 'This month, gently counted'}</h2>${line.length ? line.map(([n, e, l]) => `<div class="kc"><span>${e}</span><b>${n}</b><small>${l}</small></div>`).join('') + '<p class="hint">Only what you did. Nothing here can go down or break.</p>' : '<p class="muted">Your first kind counts appear as soon as you log something this month.</p>'}</section>`;
}
function renderJourney() { return renderJourneyNew(); }
// Old links (#month, #year, the Cycle row) land on the matching scale or subject.
const jrScroll = id => { if (['day', 'week', 'month', 'year'].includes(id)) { ui.jrScale = id; ui.jrSubj = null; } else if (id === 'cycle') ui.jrSubj = 'cycle'; ui.jrAt = today(); render(); window.scrollTo(0, 0); };
function renderMonth() {
  ui.mk = ui.mk || keyOf(today()).slice(0, 7);
  const [y, m] = ui.mk.split('-').map(Number), cur = keyOf(today()).slice(0, 7);
  const prevSheet = sheet; sheet = { kind: 'wrapped', mk: ui.mk }; let body = '';
  try { body = wrappedSheet()[1]; } catch (_) { body = '<p class="muted">Nothing to show for this month yet.</p>'; } sheet = prevSheet;
  return `<div class="periodbar"><button class="navbtn" data-act="mo" data-d="-1" aria-label="Previous month">‹</button><div class="period-label"><strong>${esc(dfmt(new Date(y, m - 1, 1), { month: 'long', year: 'numeric' }))}</strong><small>your month wrapped</small></div><button class="navbtn" data-act="mo" data-d="1" aria-label="Next month" ${ui.mk >= cur ? 'disabled' : ''}>›</button></div><section class="card">${body}</section>${sleepBandCard(ui.mk)}${mealClockCard(ui.mk)}${cycleMonthCard(ui.mk)}${patternsSection()}${paletteSection(y).replace('Mood palettes', 'Mood palettes this year')}`;
}
// ---- Mood sky: the scene takes on the colour of today's feelings ----
function moodSkyQuad(d) {
  const c = {}; const add = w => { if (EMO[w]) c[EMO[w]] = (c[EMO[w]] || 0) + 1; };
  (d.checkins || []).forEach(x => x.emotions.forEach(add)); (d.pauses || []).forEach(p => (p.moods || []).forEach(add)); eatsOf(d).forEach(e => (e.moods || []).forEach(add));
  const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return top ? top[0] : null;
}
const MOOD_SKY = { green: 'calm green sky', yellow: 'golden sky', red: 'warm, stormy-pink sky', blue: 'soft blue, quiet sky' };
// ---- Yarn constellation: every finished project becomes a star ----
function constellationCard() {
  const done = cb && Array.isArray(cb.projects) ? cb.projects.filter(p => p.status === 'done').sort((a, b) => (a.endDate || '').localeCompare(b.endDate || '')) : [];
  const W = 340, H = 220, sz = { S: 5.5, M: 7, L: 8.5, XL: 10 };
  const pts = done.map((p, i) => { const a = hash01(p.id, 31), b = hash01(p.id, 32); return { p, x: 22 + ((i * 0.618 + a * 0.5) % 1) * (W - 44), y: 22 + b * (H - 44), r: sz[p.actualSize || p.size] || 4 }; });
  const sel = pts.find(s => s.p.id === ui.star) || pts[pts.length - 1];
  const bg = Array.from({ length: 40 }, (_, i) => `<circle cx="${(hash01('bg' + i, 3) * W).toFixed(1)}" cy="${(hash01('bg' + i, 4) * H).toFixed(1)}" r="${(hash01('bg' + i, 5) * 1.1 + .3).toFixed(2)}" fill="#fff" opacity="${(hash01('bg' + i, 6) * .5 + .2).toFixed(2)}"/>`).join('');
  const thread = pts.length > 1 ? `<path d="M${pts.map(s => `${s.x.toFixed(1)} ${s.y.toFixed(1)}`).join(' L')}" fill="none" stroke="url(#cyarn)" stroke-width="1.6" stroke-dasharray="4 4" opacity=".75"/>` : '';
  const stars = pts.map((s, i) => `<g class="cstar ${sel && s.p.id === sel.p.id ? 'on' : ''}" data-act="star" data-id="${esc(s.p.id)}" style="animation-delay:${(i % 7) * .4}s"><circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="14" fill="transparent"/><circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r * 2.6}" fill="#fff6c9" opacity=".22"/><path d="M${s.x} ${s.y - s.r * 1.8}L${s.x + s.r * .45} ${s.y - s.r * .45}L${s.x + s.r * 1.8} ${s.y}L${s.x + s.r * .45} ${s.y + s.r * .45}L${s.x} ${s.y + s.r * 1.8}L${s.x - s.r * .45} ${s.y + s.r * .45}L${s.x - s.r * 1.8} ${s.y}L${s.x - s.r * .45} ${s.y - s.r * .45}Z" fill="${['#fdd817', '#f5a9b8', '#5bcefa', '#ffffff', '#ff8c00', '#c785ff'][i % 6]}"/></g>`).join('');
  return `<section class="card constel"><h2>✨ Yarn constellation</h2><p class="muted" style="margin-top:0">${done.length ? `Every finished project is a star, joined by one yarn thread in the order you made them. ${plural(done.length, 'star')} so far.` : 'When you finish a project, it becomes the first star in this sky.'}</p>
    <svg viewBox="0 0 ${W} ${H}" class="csky" role="img" aria-label="Constellation of finished projects"><defs><linearGradient id="cyarn" x1="0" x2="1"><stop offset="0" stop-color="#5bcefa"/><stop offset=".25" stop-color="#f5a9b8"/><stop offset=".5" stop-color="#ffed00"/><stop offset=".75" stop-color="#ff8c00"/><stop offset="1" stop-color="#c785ff"/></linearGradient></defs>${bg}${thread}${stars}</svg>
    ${sel ? `<p class="cstar-cap"><b>${esc(sel.p.title || 'Untitled')}</b> · finished ${esc(sel.p.endDate ? dfmt(parseKey(sel.p.endDate), { day: 'numeric', month: 'long', year: 'numeric' }) : '')}</p>` : ''}</section>`;
}
// ---- Backups with photos, and a weekly reminder ----
function cbAllPhotos() {
  return new Promise(resolve => {
    let req; try { req = indexedDB.open('craftboard'); } catch (_) { return resolve({}); }
    req.onerror = () => resolve({});
    req.onupgradeneeded = () => { try { req.transaction.abort(); } catch (_) {} resolve({}); };
    req.onsuccess = () => { const db = req.result; if (!db.objectStoreNames.contains('photos')) { db.close(); return resolve({}); }
      const out = {}, st = db.transaction('photos', 'readonly').objectStore('photos'), cur = st.openCursor(); const todo = [];
      cur.onsuccess = () => { const c = cur.result; if (c) { if (c.value instanceof Blob) todo.push([String(c.key), c.value]); c.continue(); } else { db.close();
        Promise.all(todo.map(([k, b]) => new Promise(r => { const fr = new FileReader(); fr.onload = () => { out[k] = fr.result; r(); }; fr.onerror = () => r(); fr.readAsDataURL(b); }))).then(() => resolve(out)); } };
      cur.onerror = () => { db.close(); resolve(out); }; };
  });
}
function cbWritePhotos(ph) {
  const ent = Object.entries(ph || {}).filter(([k, v]) => typeof v === 'string' && (v.startsWith('data:image/') || v.startsWith('data:application/pdf')));
  if (!ent.length) return Promise.resolve(0);
  return new Promise(resolve => {
    let req; try { req = indexedDB.open('craftboard'); } catch (_) { return resolve(0); }
    req.onerror = () => resolve(0);
    req.onupgradeneeded = () => { const db = req.result; for (const n of ['kv', 'photos', 'snapshots']) if (!db.objectStoreNames.contains(n)) db.createObjectStore(n); };
    req.onsuccess = async () => { const db = req.result; const blobs = await Promise.all(ent.map(async ([k, v]) => [k, await (await fetch(v)).blob()]));
      const tx = db.transaction('photos', 'readwrite'); blobs.forEach(([k, b]) => tx.objectStore('photos').put(b, k)); tx.oncomplete = () => { db.close(); resolve(blobs.length); }; tx.onerror = () => { db.close(); resolve(0); }; };
  });
}
const backupDue = () => { const S = state.settings, last = S.lastExport ? Date.parse(S.lastExport) : 0; return Object.keys(state.days).length >= 3 && Date.now() - last > 7 * 864e5 && state.backupSnooze !== keyOf(today()); };
// ---- Mode switch: Gentle / Balanced / Everything, one tap from Today and the + wheel ----
function modeSwitch(cls) {
  const cur = presetOf(state.settings);
  return `<div class="mode-sw ${cls || ''}" role="group" aria-label="How much to log">${Object.entries(PRESETS).map(([id, P]) => `<button class="${cur === id ? 'on' : ''}" data-act="preset" data-v="${id}" aria-pressed="${cur === id}">${P.label}</button>`).join('')}</div>${cls === 'today-modes' ? `<p class="mode-note">${esc(MODE_NOTE[cur || 'all'])}</p>` : ''}`;
}
// ---- Settings presets ----
const PRESETS = {
  gentle: { label: '🌱 Gentle', hint: 'Only the basics on Today. Meals are one tick. No trio, nudges or share reminder.', set: S => { S.detail = 'tick'; S.windDown.on = true; S.share.on = false; S.companion = true; S.showCalories = false; } },
  balanced: { label: '⚖️ Balanced', hint: 'Adds the trio, feelings, movement and crafting. Hunger before and after meals.', set: S => { S.detail = 'light'; S.windDown.on = true; S.share.on = true; S.companion = true; S.showCalories = false; } },
  all: { label: '🌈 Everything', hint: 'All of it: food and mood per meal, your day as yarn, moments, sharing.', set: S => { S.detail = 'full'; S.windDown.on = true; S.share.on = true; S.share.reply = true; S.companion = true; } },
};
const MODE_NOTE = {
  gentle: 'Today shows only the basics: meals as one tick, sleep, and Pom. No trio, no nudges, no share reminder.',
  balanced: 'Adds the daily trio, feelings, movement and crafting, and asks hunger before and after meals.',
  all: 'Everything: food and mood per meal, the yarn of your day, moments, sharing and all reminders.',
};
const modeOf = () => presetOf(state.settings) || 'all';
const presetOf = S => S.detail === 'tick' && !S.share.on ? 'gentle' : S.detail === 'light' && S.share.on ? 'balanced' : S.detail === 'full' && S.share.on ? 'all' : null;
const monthsWithData = () => new Set(Object.keys(state.days).filter(k => hasData(state.days[k])).map(k => k.slice(0, 7))).size;
// A plain explanation of how Pom grows, with today's numbers filled in.
const visitorToday = () => !!(state.visitor && state.visitor.k === keyOf(today()));
function visitorCard() {
  const V = state.visitor; if (!V) return '';
  return `<section class="card visit-card"><div class="vc-pair">${pomSvg(64, 'joy')}${pomSvg(56, 'joy', { guest: true, cols: V.cols })}</div><div><b>${visitorToday() ? `💞 ${esc(V.n)} is visiting today` : `💞 ${esc(V.n)}, your partner's companion`}</b><small>${visitorToday() ? `They're sitting together on the hill. Tomorrow morning ${esc(pomName())} tells you about the visit.` : `Has visited ${plural(V.count, 'time')}. ${esc(V.n)} comes along each time your partner sends you a picture with the Rhythm link.`}</small></div></section>`;
}
function howPomCard() {
  const k = keyOf(today()), { g } = dayGlow(k), L = pomLevel(), gold = goldenDay(k), n = pomName();
  const tonight = g < GLOW_ADV ? `${GLOW_ADV - g} more glow and ${esc(n)} goes on an adventure tonight.` : gold ? 'Golden thread done: a rare find is guaranteed tonight.' : g >= GLOW_FULL ? 'Fully glowing: tonight there is a chance of a rare find.' : `${esc(n)} goes on an adventure tonight. ${GLOW_FULL - g} more glow for a chance at a rare find.`;
  const row = (e, t, d) => `<li><span class="hp-e">${e}</span><span><b>${t}</b><small>${d}</small></span></li>`;
  const pct = L.next ? Math.round((L.g - POM_LEVELS[L.i][0]) / (L.next[0] - POM_LEVELS[L.i][0]) * 100) : 100, golden = Object.keys(state.days).filter(goldenDay).length;
  return `<details class="card how-pom" ${ui.howOpen ? 'open' : ''}><summary><span><b>Level ${L.i + 1} · ${esc(L.name)}</b><small>Today: ✨ ${Math.min(g, GLOW_FULL)}/${GLOW_FULL} glow · ${tonight}</small><span class="pp-bar" aria-hidden="true"><i style="width:${pct}%"></i></span><small>${L.next ? `${L.next[0] - L.g} glow to the ${esc(L.next[1].toLowerCase())}` : 'Fully dressed for every adventure'}${golden ? ` · ${plural(golden, 'golden thread')}` : ''}</small></span><span class="hp-q" aria-label="How ${esc(n)} grows">❓</span></summary>
    <h3 class="hp-title">How ${esc(n)} grows</h3>
    <ol class="hp-steps">
      ${row('✨', '1. Everything you log gives glow', 'A meal, check-in, sleep or movement gives +1. A craving pause, a kind reset or crafting gives +2. Finishing a project gives +3. You can never lose glow.')}
      ${row('🌙', `2. Glow sends ${esc(n)} on night adventures`, `With ${GLOW_ADV} glow or more, ${esc(n)} goes out at night and brings back a find for the nook. You hear the story the next morning.`)}
      ${row('🧵', '3. Your daily trio is a golden thread', 'Do all three small things on Today and a rare find is guaranteed that night. Six glow in a day also gives a chance at one.')}
      ${row('🏅', '4. Stickers come from your small steps', 'Each small step has a weekly goal, like taking the stairs 3 times a week. Reach it and a sticker goes in the sticker book. Pick your steps on the Move page (Today › Move).')}
      ${row('🧣', '5. Outfits come from all your glow together', `At 20, 60, 130, 230 and 380 glow ${esc(n)} gets a scarf, beanie, backpack, flower crown and starry cape. You have ${L.g} glow${L.next ? `, so ${L.next[0] - L.g} to go for the ${esc(L.next[1].toLowerCase())}` : ''}.`)}
    </ol>
    <p class="hint">No streaks and no losing. A quiet day is just a rest day.</p></details>`;
}
// Every night adventure Pom told you (the last 60), newest first. Tap one to read it again.
const pomTale = s => { const it = s.item && POM_ITEM[s.item]; return s.text.replace(/\{n\}/g, pomName()).replace('{i}', it ? `${it[1]} ${it[2].toLowerCase()}` : 'a lovely memory'); };
const pomAdvRow = s => { const it = s.item && POM_ITEM[s.item];
  return `<details class="pom-adv"><summary><span class="pa-ic">${it ? pomIco(s.item) : s.theme === 'visit' ? '💌' : '🌙'}</span><span><b>${esc(dfmt(parseKey(s.k), { weekday: 'short', day: 'numeric', month: 'short' }))}</b><small>${it ? esc(it[2]) : s.theme === 'visit' ? 'a visitor' : 'a quiet night'}</small></span></summary><p class="pom-tale">${esc(pomTale(s))}</p></details>`; };
function pomAdvSheet() {
  const L = state.companion.stories.filter(s => s.seen).slice().reverse();
  return [`📚 ${esc(pomName())}'s adventures`, L.length ? `<p class="hint" style="margin-top:0">Newest first. Tap one to read it again.</p>${L.map(pomAdvRow).join('')}` : '<p class="muted">No adventures yet. With a little glow, Pom goes out tonight.</p>', ''];
}
// One card for everything to read: the bedtime serial, Pom's adventures and the weekly letters.
function readingCorner() {
  const n = esc(pomName()), adv = state.companion.stories.filter(s => s.seen).length, ep = storyState().ep + 1;
  const lk = keyOf(addDays(sundayOf(today()), today().getDay() === 0 && new Date().getHours() >= 12 ? 0 : -7));
  const row = (act, e, t, s, extra = '') => `<button class="rc-row" data-act="${act}" ${extra}><span class="rc-e">${e}</span><span><b>${t}</b><small>${s}</small></span><span class="dsf-a">›</span></button>`;
  return `<section class="card rc-card"><h2>📚 Reading corner</h2>
    ${partOn('story') ? row('story-open', '🌙', 'Bedtime story', ep > 1 ? `episode ${ep} · read all ${ep} again` : 'the first episode') : ''}
    ${row('pom-adv', '🗺️', `${n}'s adventures`, adv ? `${plural(adv, 'story', 'stories')}, newest first` : 'the first one comes after a day with a little glow')}
    ${row('letter', '💌', 'Letters', `${n}'s letter about your week`, `data-k="${lk}"`)}</section>`;
}
// Pom's nook as a big room: Pom in the middle, your finds on the shelf, the sill, the wall and the floor.
const NOOK_SLOTS = [[14, 30], [30, 30], [70, 30], [86, 30], [10, 78], [25, 84], [75, 84], [90, 78]];
function nookRoom(big) {
  const C = state.companion, have = new Set(C.found.map(f => f.id)), placed = C.placed.filter(id => have.has(id) && POM_ITEM[id]);
  const items = placed.map((id, i) => `<span class="nk-it" style="left:${NOOK_SLOTS[i][0]}%;top:${NOOK_SLOTS[i][1]}%" title="${esc(POM_ITEM[id][2])}">${pomIco(id)}</span>`).join('');
  return `<${big ? 'button' : 'div'} class="nook-room ${big ? 'big' : ''}" ${big ? `data-act="pom-nook" aria-label="${esc(pomName())}'s nook. Tap to arrange it"` : ''}><span class="nk-win"></span><span class="nk-shelf l"></span><span class="nk-shelf r"></span><span class="nk-rug"></span><span class="nk-pom">${pomSvg(big ? 104 : 84, '')}</span>${items}
    <span class="nk-cap">🏡 ${esc(pomName())}'s nook${placed.length ? ` · ${placed.length} of 8 spots` : big ? ' · tap to put your finds here' : ''}</span></${big ? 'button' : 'div'}>`;
}
// One island on the map: what Pom found there, when, and the story that went with it.
function pomIslandSheet() {
  const isl = POM_ISLANDS.find(i => i[0] === sheet.v) || POM_ISLANDS[0], C = state.companion, its = POM_ITEMS.filter(i => i[3] === isl[0]);
  const got = C.found.filter(f => POM_ITEM[f.id] && POM_ITEM[f.id][3] === isl[0]), left = its.length - new Set(got.map(f => f.id)).size, n = esc(pomName());
  if (!got.length) return [`☁️ ???`, `<p class="lead" style="margin-top:0">This island is still in the clouds. ${n} hasn't been here yet.</p><p class="hint">${plural(its.length, 'thing')} to find here. ${isl[0] === 'rare' ? 'Rare finds come after a golden thread day (your daily trio) or a day with lots of glow.' : 'Every night after a day with a little glow, Pom might sail this way.'}</p>`, ''];
  const tale = f => C.stories.find(s => s.item === f.id && s.k === f.k);
  return [`🏝️ ${esc(isl[1])}`, `<ul class="isl-list">${got.slice().reverse().map(f => { const it = POM_ITEM[f.id], t = tale(f);
      return `<li><span class="isl-e">${pomIco(f.id)}</span><span><b>${esc(it[2])}</b><small>found ${esc(dfmt(parseKey(f.k), { day: 'numeric', month: 'long' }))}</small>${t ? `<em>${esc(pomTale(t))}</em>` : ''}</span><button class="btn sm ${C.placed.includes(f.id) ? 'on' : ''}" data-act="pom-place" data-v="${f.id}">${C.placed.includes(f.id) ? '🏡 In the nook' : '＋ Nook'}</button></li>`; }).join('')}</ul>
    ${left ? `<p class="hint">${plural(left, 'more thing')} still out there on this island.</p>` : '<p class="hint">Everything on this island is found. ✨</p>'}`, ''];
}
function renderPomTab() {
  if (!pomOn()) return `<section class="card"><h2>Pom is resting</h2><p class="muted">Your companion is switched off.</p><button class="btn primary" data-act="nav" data-view="settings">Open settings</button></section>`;
  const C = state.companion, unseen = C.stories.some(s => !s.seen);
  // Level and glow, the map, what Pom remembers, your partner, then the finds; the sky once you finished a project.
  const have = new Set(C.found.map(f => f.id)), st = stickers(), doneP = cb && Array.isArray(cb.projects) && cb.projects.some(p => p.status === 'done');
  const finds = fold('pomfinds', '🏅 Stickers & finds', `${have.size} of ${POM_ITEMS.length} found${st.length ? ` · ${plural(st.length, 'sticker')}` : ''}`,
    pomNookSheet(true)[1] + (doneP ? '' : '<p class="hint">✨ When you finish a craft project, it becomes the first star of a yarn constellation here.</p>'), false);
  const body = howPomCard() + '<div class="pom-map tappable" id="pom-map"></div><p class="hint pom-map-h">Tap an island to see what Pom found there.</p>' + nookRoom(true) + memoryCard('pom') + visitorCard() + giftShelfCard() + readingCorner() + finds + (doneP ? constellationCard() : '');
  return `<div class="pom-head">${pomSvg(84, unseen ? 'joy' : '')}<div class="pom-hd"><h2>${esc(pomName())}'s world</h2>${unseen ? '' : `<small class="muted">${plural(C.stories.length, 'adventure')} so far</small>`}${unseen ? '<div class="pom-hd-acts"><button class="btn primary sm" data-act="pom-story">🌙 Hear last night\'s story</button></div>' : ''}</div></div>${body}`;
}
// Morning ritual: story, sleep, today's trio. Opens once a day, in the morning.
function morningDue() { const h = new Date().getHours(), tk = keyOf(today()); return state.settings.introSeen && state.ritual !== tk && h >= 4 && h < 13; }
// Evening ritual: wind-down, Pom's goodnight, and the share picture, in one gentle flow.
function eveningDue() {
  const S = state.settings, tk = keyOf(today()), now = nowMin(), bed = toMin(S.windDown.bed) ?? 1380;
  return S.introSeen && S.windDown.on && state.eveRitual !== tk && now >= bed - S.windDown.win && now < bed + 120;
}
function eveMissing() {
  const k = keyOf(today()), d = state.days[k] || {}, now = nowMin(), out = [];
  for (const m of activeMeals(d)) if (m.on && !(d.meals && d.meals[m.id]) && toMin(m.time) <= now) out.push({ id: 'meal:' + m.id, e: '🍽️', l: m.name || 'Meal', s: `planned around ${m.time}`, act: 'ev-go', what: 'meal', v: m.id });
  if (!gpActive() && !(d.checkins || []).length) out.push({ id: 'mood', e: '💭', l: 'How was your day?', s: 'one quick mood check-in', act: 'ev-go', what: 'mood' });
  if (!(d.moves || []).length) out.push({ id: 'move', e: '🏃', l: 'Did you move today?', s: 'a walk counts, so do stairs', act: 'ev-go', what: 'move' });
  const cur = cb && partOn('craft') ? currentProject() : null, e = cbDay(k);
  if (cur && !(e && (e.projects || []).length)) out.push({ id: 'craft', e: '🎨', l: `Crafted on ${cur.p.title || 'your project'}?`, s: 'tap if you did, even 10 minutes', act: 'ev-go', what: 'craft', v: cur.p.id });
  return out;
}
function openEvening() { state.eveRitual = keyOf(today()); save(); openSheet({ kind: 'evening', step: eveMissing().length ? 'catch' : 'wind' }); }
// One long serial (js/story.js). The next episode unlocks on a new day, once the last one was opened.
function storyState() { return state.settings.story || { ep: 0, readOn: null }; }
function storyEp(k) { const s = storyState(); if (!storyReady()) return s.ep; return Math.min(STORY.length - 1, s.readOn && s.readOn < k ? s.ep + 1 : s.ep); }
function storyRead(k) { if (!storyReady()) { loadScript('js/story.js', () => storyRead(k)); return; } const ep = storyEp(k); state.settings.story = { ep, readOn: k }; save(); }
const storyParas = t => t.split('\n\n').map(p => `<p>${esc(p)}</p>`).join('');
function storyBlock(k) {
  if (!storyReady()) return storyWait();
  const ep = storyEp(k), [t, body] = STORY[ep];
  return `<details class="bedtime"><summary data-act="story-read">📖 ${esc(pomName())} reads: episode ${ep + 1} · ${esc(t)}</summary><div class="story-txt">${storyParas(body)}</div><div class="act-row"><button class="btn sm" data-act="story-open">All episodes</button></div></details>`;
}
function storySheet() {
  if (!storyReady()) return ['📖 Bedtime story', storyWait(), ''];
  const max = Math.max(storyState().ep, 0), i = Math.min(ui.storyI != null ? ui.storyI : max, max), [t, body] = STORY[i];
  return [`📖 ${STORY_TITLE}`, `<p class="hint">Episode ${i + 1} of ${STORY.length} · a new one each evening</p><h3 class="story-h">${esc(t)}</h3><div class="story-txt">${storyParas(body)}</div>${i === STORY.length - 1 ? '<p class="hint">That was the last one. You can read it all again any time.</p>' : ''}`,
    `<button class="btn" data-act="story-go" data-v="${i - 1}" ${i ? '' : 'disabled'}>‹ Earlier</button><span class="spacer"></span><button class="btn" data-act="story-go" data-v="${i + 1}" ${i < max ? '' : 'disabled'}>Later ›</button>`];
}function eveningSheet() {
  const S = state.settings, k = keyOf(today()), d = state.days[k] || {};
  if (sheet.step === 'catch') {
    const miss = eveMissing();
    return ['🌙 Before you wind down', miss.length ? `<p class="lead">A few things aren't logged yet today. Tap any you want to fill in; skip the rest, no problem at all.</p>
      ${miss.map(m => `<div class="ev-row">${m.what === 'gpfog' ? '<span class="ev-tick-sp"></span>' : `<button class="ev-tick" data-act="ev-tick" data-what="${m.what}" ${m.v ? `data-v="${esc(m.v)}"` : ''} aria-label="Done: ${esc(m.l)}">✓</button>`}<span class="ev-txt"><b>${m.e} ${esc(m.l)}</b><small>${m.what === 'mood' ? '' : esc(m.s)}</small>${m.what === 'gpfog' ? `<span class="ev-faces gp-faces">${[1, 2, 3, 4, 5].map(i => `<button data-act="ev-tick" data-what="gpfog" data-v="${i}" aria-label="${esc(GP_FOG[i])}">${['', '🌤️', '⛅', '🌥️', '☁️', '🌫️'][i]}</button>`).join('')}</span><small>1 clear … 5 can't think</small>` : ''}${m.what === 'mood' ? `<span class="ev-faces">${[['calm', '😌'], ['happy', '😊'], ['tired', '😮‍💨'], ['stressed', '😣'], ['sad', '😔']].map(([w, f]) => `<button data-act="ev-tick" data-what="mood" data-v="${w}" aria-label="${esc(emoLabel(w))}">${f}</button>`).join('')}</span>` : ''}</span>${m.what !== 'craft' && m.what !== 'gpfog' ? `<button class="ev-full" data-act="ev-go" data-what="${m.what}" ${m.v ? `data-v="${esc(m.v)}"` : ''} aria-label="Full check-in">Full ›</button>` : ''}</div>`).join('')}
      <p class="hint">✓ logs it quickly. "Full" opens the whole check-in.</p>`
      : '<p class="lead">Everything is logged for today. Lovely. 💛</p>',
      '<span class="spacer"></span><button class="btn primary" data-act="ev-wind">On to winding down</button>'];
  }
  if (sheet.step === 'body') return ['🩺 Your body today', `<p class="lead" style="margin-top:0">One tap for today, then winding down.</p>${gpForm(d, 'pm')}`, '<span class="spacer"></span><button class="btn primary" data-act="ev-wind">On to winding down</button>'];
  if (sheet.step === 'wind') {
    const done = d.wind || [];
    return [`🌙 Wind down · bedtime ${S.windDown.bed}`, `<p class="lead">More sleep is one of the strongest levers for calmer eating tomorrow. Tick what you do, or tap Not today.</p>
      <p class="hint">Your wind-down window starts ${state.settings.windDown.win} minutes before bed. Tomorrow you get up at ${S.windDown.wake}, whatever happens tonight.</p>
      ${rtList('wind')}<button class="btn sm ghost-edit" data-act="routine-edit">✏️ Edit activities</button>${gpActive() ? `<h3 class="sl-h rt-body-h">🩺 Your body this evening</h3>${gpForm(d, 'pm-r')}` : ''}${sleepingNow() ? '' : '<button class="btn block" data-act="sleep-now" style="margin-top:10px">🌙 I\'m going to sleep now</button>'}`,
      '<span class="spacer"></span><button class="btn primary" data-act="ev-next">Next</button>'];
  }
  const { g } = dayGlow(k), golden = goldenDay(k), n = pomName();
  const plan = golden ? `${n} is following your golden thread tonight. A rare find is waiting.` : g >= GLOW_ADV ? `${n} has enough glow for an adventure tonight.` : `${n} will rest and watch the stars tonight. Tomorrow is a fresh day.`;
  return [`✨ Goodnight`, `<div class="night-scene">${Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 53) % 96}%;top:${(i * 37) % 60 + 4}%;animation-delay:${(i % 5) * .5}s"></i>`).join('')}<span class="moon"></span>${pomOn() ? `<div class="ns-pom">${pomSvg(96, 'sleep')}</div>` : ''}</div>
    <p class="pom-tale">${pomOn() ? esc(plan) : 'Sleep well. Tomorrow is a fresh day.'}</p>
    ${partOn('story') ? storyBlock(k) : ''}
    <div class="ev-sum"><span>✨ ${Math.min(g, GLOW_FULL)}/${GLOW_FULL} glow</span><span>🧵 ${trioFor(k).map(id => trioItem(k, id)).filter(i => i && i.done).length}/3 trio</span>${d.sleep ? '' : ''}</div>`,
    `${d.shared ? '' : '<button class="btn" data-act="ev-share">💬 Share today</button>'}<span class="spacer"></span><button class="btn primary" data-act="close">Goodnight 🌙</button>`];
}
function openMorning() {
  const tk = keyOf(today()), d = state.days[tk] || {}, steps = [];
  if (pomOn() && state.companion.stories.some(s => !s.seen)) steps.push('story');
  if (!((d.sleep && d.sleep.bed))) steps.push('body');
  if (!rtAnswered(tk, 'morn') || bodyOpen(tk, 'am')) steps.push('wake');
  { const it = trioFor(tk).map(id => trioItem(tk, id)).filter(Boolean); if (modeOf() !== 'gentle' && it.some(i => !i.done)) steps.push('trio'); }
  if (backupDue()) steps.push('backup');
  if (!steps.length) steps.push('alldone');
  state.ritual = tk; save();
  openSheet({ kind: 'morning', steps, i: 0 });
}
function morningSheet() {
  const st = sheet.steps[sheet.i], last = sheet.i === sheet.steps.length - 1, dots = `<div class="m-dots">${sheet.steps.map((_, j) => `<i class="${j === sheet.i ? 'on' : ''}"></i>`).join('')}</div>`;
  const next = `<span class="spacer"></span><button class="btn primary" data-act="m-next">${last ? 'Let\'s go ✨' : 'Next'}</button>`;
  if (st === 'story') {
    const C = state.companion, ss = C.stories.filter(s => !s.seen), s = ss[ss.length - 1], it = s.item && POM_ITEM[s.item];
    const text = s.text.replace(/\{n\}/g, pomName()).replace('{i}', it ? `${it[1]} ${it[2].toLowerCase()}` : 'a lovely memory');
    return [`🌅 Good morning`, `<div class="pom-story"><div class="pom-stage">${pomSvg(110, 'joy')}${it ? `<div class="pom-find">${it[1]}</div>` : ''}</div><p class="pom-tale">${esc(text)}</p>${ss.length > 1 ? `<p class="hint">…and ${plural(ss.length - 1, 'more adventure')} in ${esc(pomName())}'s world.</p>` : ''}</div>${dots}`, next];
  }
  if (st === 'wake') {
    const done = (state.days[keyOf(today())] || {}).morn || [];
    return [`🌅 Morning routine · up at ${state.settings.windDown.wake}`, `<p class="lead">The same wake time every day, also at weekends and after a bad night, is the strongest anchor for better sleep. Tick what you did. Didn't get to something? Tap Not today, that's an answer too.</p>
      ${rtList('morn')}<button class="btn sm ghost-edit" data-act="routine-edit">✏️ Edit activities</button>${gpActive() ? `<h3 class="sl-h rt-body-h">🩺 Your body this morning</h3>${gpForm(state.days[keyOf(today())] || {}, 'am-r')}` : ''}${dots}`, next];
  }
  if (st === 'alldone') return ['🌅 Good morning', '<p class="lead">Everything for this morning is already done. Have a gentle day. 💛</p>', '<span class="spacer"></span><button class="btn primary" data-act="close">Thanks</button>'];
  if (st === 'backup') return ['💾 Weekly backup', `<p class="lead" style="margin-top:0">It's been a week. One tap saves a copy of everything (photos too). Choose Files, iCloud Drive or Google Drive in the share menu.</p><button class="btn primary" data-act="backup-share">💾 Save backup</button>${dots}`, next];
  if (st === 'body') { const tk = keyOf(today()); return ['😴 Last night', `<p class="lead" style="margin-top:0">How you slept. Skip anything.</p>${awakeDue() ? '<button class="btn primary block" data-act="awake-now" style="margin-bottom:10px">🌅 I just woke up</button>' : ''}${sleepCompact(tk)}${dots}`, next]; }
  const k = keyOf(today()), it = trioFor(k).map(id => trioItem(k, id)).filter(Boolean);
  return ['🧵 Today\'s trio', `<p class="lead">Three small things for today. Do all three and you spin a golden thread, which means a rare find tonight. Missing them costs nothing.</p><div class="trio-row big">${it.map(i => `<div class="trio-i ${i.done ? 'on' : ''}"><span>${i.done ? '✓' : i.ico}</span><small>${esc(i.l)}</small></div>`).join('')}</div>${dots}`, next];
}
function linkWeatherHere() {
  if (!navigator.geolocation) { toast('Location isn\'t available on this device'); return; }
  navigator.geolocation.getCurrentPosition(async pos => {
    state.settings.weather = { name: 'My location', country: '', lat: Math.round(pos.coords.latitude * 10) / 10, lon: Math.round(pos.coords.longitude * 10) / 10, here: true };
    state.wxAt = 0; save(); await fetchWeather(true); render(); toast('Weather follows your location');
  }, () => toast('No location permission. You can type your town in Settings instead.'), { maximumAge: 6 * 36e5, timeout: 15000 });
}


/* ---------- GP log: a short, time-boxed symptom log to take to the huisarts. Notes, not a diagnosis. ---------- */
// Sleep: bedtime, wake-up time and time awake in the night. Hours are worked out from those.
const SL_WK = ['No', 'Once', 'Twice', '3+ times'], SL_AW = [[15, '~15 min'], [30, '~30 min'], [60, '~1 hour'], [120, '2 hours+']];
function sleepHours(bed, up, aw) { const b = toMin(bed), u = toMin(up); if (b == null || u == null) return null; let m = u - b; if (m <= 0) m += 1440; m -= aw || 0; return Math.max(0, Math.round(m / 30) / 2); }
function lastSleep() { const ks = Object.keys(state.days).filter(k => state.days[k].sleep && state.days[k].sleep.bed).sort(); return ks.length ? state.days[ks[ks.length - 1]].sleep : null; }
function sleepDraft(k) { const d = state.days[k] || {}, s = d.sleep || {}, l = lastSleep() || {}, W = state.settings.windDown; return { bed: s.bed || l.bed || W.bed, up: s.up || (d.gp && d.gp.wake) || l.up || W.wake, wk: s.wk || 0, aw: s.aw || 0, saved: !!(s.bed && s.up) }; }
function sleepSet(k, f, v) {
  const d = dayOf(k, true), x = sleepDraft(k), s = { ...(d.sleep || {}), bed: x.bed, up: x.up, wk: x.wk, aw: x.aw };
  if (f) s[f] = v;
  if (f === 'wk' && !v) s.aw = 0;
  if (f === 'wk' && v && !s.aw) s.aw = 30;
  s.h = sleepHours(s.bed, s.up, s.wk ? s.aw : 0); if (s.h == null) return;
  if (!s.wk) { delete s.wk; delete s.aw; }
  d.sleep = s; save();
}
// One tap: "Going to sleep" remembers the time for tonight; "I'm awake" fills in the night with it.
const sleepNightKey = () => keyOf(new Date().getHours() >= 12 ? addDays(today(), 1) : today());
const sleepingNow = () => !!(state.bedNow && state.bedNow.k === sleepNightKey() && !((state.days[state.bedNow.k] || {}).sleep || {}).up);
const awakeDue = () => { const h = new Date().getHours(), s = (state.days[keyOf(today())] || {}).sleep; return h >= 4 && h < 14 && !(s && s.up && s.bed); };
const bedDue = () => { const h = new Date().getHours(), bed = toMin(state.settings.windDown.bed) ?? 1380, now = nowMin(); return !sleepingNow() && (now >= bed - 150 || h < 4); };
function sleepNow() {
  const prev = state.bedNow ? { ...state.bedNow } : null;
  state.bedNow = { k: sleepNightKey(), at: nowHM(), wake: 0 }; save();
  toast(`🌙 Sleep well. In bed at ${state.bedNow.at}`, { label: 'Undo', fn: () => { state.bedNow = prev; save(); render(); } });
}
function awakeNow() {
  const k = keyOf(today()), d0 = state.days[k], before = d0 && d0.sleep ? { ...d0.sleep } : null, b = state.bedNow && state.bedNow.k === k ? state.bedNow : null;
  if (b) sleepSet(k, 'bed', b.at);
  sleepSet(k, 'up', nowHM());
  if (b && b.wake) { sleepSet(k, 'wk', Math.min(3, b.wake)); }
  const s = (state.days[k] || {}).sleep;
  toast(s ? `🌅 Good morning. About ${fmtH(s.h)} of sleep` : '🌅 Good morning', { label: 'Undo', fn: () => { const dd = dayOf(k, true); if (before) dd.sleep = before; else delete dd.sleep; cleanDay(k); save(); render(); } });
}
function wokeInNight() { if (!state.bedNow) return; state.bedNow.wake = (state.bedNow.wake || 0) + 1; save(); toast(`Noted: awake ${state.bedNow.wake === 1 ? 'once' : state.bedNow.wake + ' times'}. Calm breaths, back to sleep 💜`); }
// The right button for the time of day, for Today and the routines.
function sleepQuick(big) {
  const cls = big ? 'btn primary block' : 'rt-pill hot';
  if (sleepingNow()) return `<button class="${big ? 'btn block' : 'rt-pill'}" data-act="woke-night">😴 In bed since ${esc(state.bedNow.at)} · woke up?</button>${new Date().getHours() < 14 && new Date().getHours() >= 4 ? `<button class="${cls}" data-act="awake-now">🌅 I'm awake</button>` : ''}`;
  if (awakeDue()) return `<button class="${cls}" data-act="awake-now">🌅 I'm awake</button>`;
  if (bedDue()) return `<button class="${cls}" data-act="sleep-now">🌙 Going to sleep</button>`;
  return '';
}
const wokeAt = d => (d.sleep && d.sleep.up) || (d.gp && d.gp.wake) || null;
function sleepForm(k) {
  const x = sleepDraft(k), chip = (f, v, l, on) => `<button class="chip calm ${on ? 'on' : ''}" data-act="sl-set" data-k="${k}" data-f="${f}" data-v="${v}" aria-pressed="${on}">${esc(l)}</button>`;
  return `<div class="sl-form"><div class="inline sl-times"><label>🛏️ Went to bed<input class="input" type="time" data-sl="bed" data-k="${k}" value="${esc(x.bed)}"></label><label>🌅 Woke up<input class="input" type="time" data-sl="up" data-k="${k}" value="${esc(x.up)}"></label></div>
    <div class="field"><span class="lab">Awake in the night?</span><div class="chips">${SL_WK.map((l, i) => chip('wk', i, l, x.wk === i)).join('')}</div></div>
    ${x.wk ? `<div class="field"><span class="lab">Awake for about, in total</span><div class="chips">${SL_AW.map(([m, l]) => chip('aw', m, l, x.aw === m)).join('')}</div></div>` : ''}
    <p class="sl-sum">${x.saved ? `✓ About <b>${fmtH(sleepHours(x.bed, x.up, x.wk ? x.aw : 0))}</b> of sleep` : `<button class="btn sm primary" data-act="sl-ok" data-k="${k}">✓ That's right</button> <span class="muted">about ${fmtH(sleepHours(x.bed, x.up, x.wk ? x.aw : 0))} of sleep</span>`}</p></div>`;
}
function sleepSummary(s) { if (!s) return 'not logged yet'; return s.bed && s.up ? `${s.bed}–${s.up} · ${fmtH(s.h)}${s.wk ? ` · awake ${SL_WK[s.wk].toLowerCase()}` : ''}` : fmtH(s.h); }
// What the morning still needs: sleep not saved, body questions open, or a period question that matters now.
function periodAsk(k) {
  if (!cycleActive()) return false; const ci = cyInfo(k), y = state.days[keyOf(addDays(parseKey(k), -1))] || {}, d = state.days[k] || {};
  return !ci.starts.length || d.period >= 1 || y.period >= 1 || (ci.n && ci.n >= ci.L - 3) || !!ui.cyAsk;
}
const usedLately = f => { const t = today(); for (let i = 1; i <= 30; i++) { const d = state.days[keyOf(addDays(t, -i))]; if (d && f(d)) return true; } return false; };
function sleepCompact(k) { const s = (state.days[k] || {}).sleep; if (!s || !s.bed || ui.slEdit === k) return sleepForm(k); return `<div class="sl-done"><span>😴 ${esc(sleepSummary(s))}</span><button class="btn sm" data-act="sl-change" data-k="${k}">Change</button></div>`; }
const GP_DIZZY = ['Fine', 'Dizzy', 'Vision went dark', 'Had to sit or hold on'];
const GP_HEAD = ['No headache', 'Mild', 'Bad', 'Terrible'];
const GP_FOG = [null, 'Clear', 'A bit hazy', 'Foggy', 'Very foggy', 'Can\'t think'];
const GP_SRC = [
  ['Standing up, dizzy or light-headed', 'https://www.thuisarts.nl/duizelig/ik-ben-duizelig'],
  ['Light feeling in your head', 'https://www.thuisarts.nl/licht-gevoel-in-hoofd'],
  ['Sleeping badly, waking early', 'https://www.thuisarts.nl/slecht-slapen/ik-slaap-slecht-wat-kan-zijn'],
  ['Headache', 'https://www.thuisarts.nl/hoofdpijn/ik-heb-hoofdpijn'],
  ['Tired, brain fog', 'https://www.thuisarts.nl/moeheid/ik-ben-moe-wat-kan-ik-eraan-doen'],
  ['Eating', 'https://www.thuisarts.nl/gezond-eten/ik-wil-gezond-eten'],
  ['Moving', 'https://www.thuisarts.nl/gezond-leven/ik-wil-gezond-bewegen'],
  ['Stress and feelings', 'https://www.thuisarts.nl/stress/ik-wil-beter-omgaan-met-stress'],
  ['Symptoms before your period (keep notes for 3 months)', 'https://www.thuisarts.nl/premenstrueel-syndroom/hoe-weet-ik-of-ik-premenstrueel-syndroom-heb'],
  ['Irregular periods', 'https://www.thuisarts.nl/vaginaal-bloedverlies/ik-heb-onregelmatig-vaginaal-bloedverlies']
];
function gpSources(open) { return `<details class="gp-src" ${open ? 'open' : ''}><summary>📚 Sources: thuisarts.nl</summary><ul>${GP_SRC.map(([l, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(l)}</a> <small>${u.replace('https://www.', '')}</small></li>`).join('')}</ul></details>`; }
function gpActive() { return state.settings.body !== false; }
// Body notes twice a day: the morning part (am) and the evening part (pm). Without a part, both (the Body sheet).
// Dizzy, headache and brain fog are asked in both; bleeding is one answer for the day; the routine also asks your mood.
function gpForm(d, part) {
  if (!part) { const h = new Date().getHours(), g0 = d.gp || {}, amDone = ['dizzy', 'head', 'fogAM'].some(f => g0[f] != null), pmNow = h >= 17 || (h >= 12 && amDone);
    const AM = ['🌅 This morning', gpForm(d, 'am')], PM = ['🌙 This evening', gpForm(d, 'pm')], [now_, other] = pmNow ? [PM, AM] : [AM, PM];
    const n = ['dizzy', 'head', 'fogAM', 'dizzyPM', 'headPM', 'fogPM'].filter((f, i) => (pmNow ? i < 3 : i >= 3) && g0[f] != null).length;
    return `<h3 class="sl-h">${now_[0]}</h3>${now_[1]}${sheetFold('gp-' + (pmNow ? 'am' : 'pm'), other[0], n ? `${n} answered` : 'optional', other[1])}${cycleActive() ? `<div class="field"><span class="lab">🩸 Bleeding today?</span>${periodChips(keyOf(today()))}</div>` : ''}${gpNote(d, false)}`; }
  const g = d.gp || {}, am = part !== 'pm' && part !== 'pm-r', r = part.endsWith('-r'), chip = (f, v, l, on) => `<button class="chip calm ${on ? 'on' : ''}" data-act="gp-set" data-f="${f}" data-v="${v}" aria-pressed="${on}">${esc(l)}</button>`;
  const dz = am ? 'dizzy' : 'dizzyPM', hd = am ? 'head' : 'headPM', fg = am ? 'fogAM' : 'fogPM';
  let h = r ? rtMoodRow(am ? 'am' : 'pm') : '';
  h += `<div class="field"><span class="lab">${am ? '💫 When you stood up this morning' : '💫 Standing up during the day'}</span><div class="chips">${GP_DIZZY.map((l, i) => chip(dz, i, l, g[dz] === i)).join('')}</div></div>
    <div class="field"><span class="lab">${am ? '🤕 Headache right now' : '🤕 Headache this evening'}</span><div class="chips">${GP_HEAD.map((l, i) => chip(hd, i, l, g[hd] === i)).join('')}</div></div>
    <div class="field"><span class="lab">${am ? '🌫️ Your head right now' : '🌫️ Brain fog today, overall'}</span><div class="chips">${[1, 2, 3, 4, 5].map(i => chip(fg, i, GP_FOG[i], g[fg] === i)).join('')}</div></div>`;
  if (r && cycleActive()) h += `<div class="field"><span class="lab">🩸 Bleeding today?</span>${periodChips(keyOf(today()))}</div>`;
  if (am && (g.pl || usedLately(x => x.gp && x.gp.pl))) h += `<details class="gp-more" ${g.pl || g.ps ? 'open' : ''}><summary>Optional: pulse lying down and standing</summary><p class="hint">Lie down 5 minutes, count your pulse for a minute. Then stand up and count again after 3 minutes. Only if you feel up to it.</p>
      <div class="inline"><input class="input" type="number" inputmode="numeric" min="30" max="220" placeholder="lying" data-gp="pl" value="${g.pl || ''}" aria-label="Pulse lying"><input class="input" type="number" inputmode="numeric" min="30" max="220" placeholder="standing" data-gp="ps" value="${g.ps || ''}" aria-label="Pulse standing"></div></details>`;
  if (!am) h += gpNote(d, true);
  return h;
}
function gpNote(d, fold) {
  const g = d.gp || {};
  if (fold && !g.note && !ui.noteShow && !usedLately(x => x.gp && x.gp.note)) return '<button class="linkbtn" data-act="note-show">＋ Add a note</button>';
  return `<div class="field"><label for="gp-note">Anything else? <span style="font-weight:400">(optional)</span></label><input class="input" id="gp-note" data-gp="note" maxlength="300" value="${esc(g.note || '')}" placeholder="e.g. very busy day, skipped lunch, took a painkiller"></div>`;
}
// Worst of morning and evening, for charts and summaries. null when neither was noted.
const gpMax = (g, a, b) => { g = g || {}; return g[a] == null && g[b] == null ? null : Math.max(g[a] ?? 0, g[b] ?? 0); };
const gpDizzy = g => gpMax(g, 'dizzy', 'dizzyPM'), gpHead = g => gpMax(g, 'head', 'headPM');
// Is the morning or evening body part of the routine still open?
function bodyOpen(k, part) {
  if (!gpActive()) return false;
  const d = state.days[k] || {}, g = d.gp || {}, am = part === 'am';
  return g[am ? 'dizzy' : 'dizzyPM'] == null || g[am ? 'head' : 'headPM'] == null || !g[am ? 'fogAM' : 'fogPM'] || !rtMoodOf(k, part) || (cycleActive() && d.period == null);
}
function gpLine(k, d) {
  if (!gpActive()) return '';
  const g = d.gp || {}, bits = [gpDizzy(g) != null ? GP_DIZZY[gpDizzy(g)].toLowerCase() + ' standing up' : '', g.fogAM ? `fog ${g.fogAM}/5 morning` : '', g.fogPM ? `${g.fogPM}/5 evening` : '', gpHead(g) ? `${GP_HEAD[gpHead(g)].toLowerCase()} headache` : '', d.period ? `🩸 ${PERIOD[d.period].toLowerCase()}` : '', cycleActive() && cycleDayOf(k) ? `cycle day ${cycleDayOf(k)}` : ''].filter(Boolean);
  return `<div class="gp-line"><b>🩺 Body</b><span>${bits.length ? esc(bits.join(' · ')) : 'nothing noted today'}</span><button class="btn sm" data-act="gp-open">${bits.length ? 'Edit' : 'Note'}</button><button class="btn sm" data-act="gp-sum">For my GP</button></div>`;
}
const gpSpan = () => ui.gpFrom && isKey(ui.gpFrom) && ui.gpFrom <= keyOf(today()) ? Math.min(366, kDiff(ui.gpFrom, keyOf(today())) + 1) : (ui.gpDays || 14);
const gpQs = () => state.gpQs || [];
function gpRows() {
  const n = gpSpan(), out = [], t0 = today();
  for (let i = n - 1; i >= 0; i--) { const dt = addDays(t0, -i), k = keyOf(dt), d = state.days[k] || {}, e = cbDay(k);
    out.push({ k, dt, d, g: d.gp || {}, sleep: d.sleep, eats: eatsOf(d), moods: [...new Set((d.checkins || []).flatMap(c => c.emotions))], moves: d.moves || [], crafted: !!(e && (e.projects || []).length) }); }
  return out;
}
function gpSummaryHtml() {
  const rows = gpRows().filter(r => Object.keys(r.g).length || r.d.period || r.sleep || r.eats.length || r.moods.length || r.moves.length || r.crafted), S = state.settings;
  const n = rows.length, dz = rows.filter(r => gpDizzy(r.g) >= 1).length, dark = rows.filter(r => gpDizzy(r.g) >= 2).length, sit = rows.filter(r => gpDizzy(r.g) === 3).length;
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const wakes = rows.map(r => toMin(wokeAt(r.d))).filter(m => m != null), early = wakes.filter(m => m < 330).length;
  const avgT = a => { if (!a.length) return '–'; const m = Math.round(avg(a)); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
  const fogs = rows.flatMap(r => [r.g.fogAM, r.g.fogPM]).filter(Boolean);
  const pulses = rows.filter(r => r.g.pl && r.g.ps);
  const slept = rows.filter(r => r.sleep), rested = slept.map(r => r.sleep.r).filter(Boolean);
  const eatDays = rows.filter(r => r.eats.length), firsts = eatDays.map(r => Math.min(...r.eats.map(e => toMin(e.at)).filter(m => m != null))).filter(Number.isFinite);
  const pauses = rows.reduce((a, r) => a + (r.d.pauses || []).length, 0);
  const feel = {}; rows.forEach(r => r.moods.forEach(w => { feel[w] = (feel[w] || 0) + 1; }));
  const topFeel = Object.entries(feel).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w, c]) => `${emoLabel(w)} (${c} ${c === 1 ? 'day' : 'days'})`);
  const movedDays = rows.filter(r => r.moves.length).length, mins = rows.reduce((a, r) => a + r.moves.reduce((x, m) => x + (m.mins || 0), 0), 0);
  const craftDays = rows.filter(r => r.crafted).length;
  const body = [
    `${rows.some(r => r.sleep && r.sleep.bed) ? '' : `Usual bedtime ${S.windDown.bed}. `}Woke on average at ${avgT(wakes)}${wakes.length ? `, before 05:30 on ${early} of ${wakes.length} mornings` : ''}.`,
    `Standing up (morning or during the day): dizzy on ${dz} of ${n} days, vision went dark on ${dark}, had to sit down or hold on on ${sit}.`,
    `Brain fog (1 clear to 5 can't think): average ${fogs.length ? avg(fogs).toFixed(1) : '–'}, foggy (3 or more) on ${rows.filter(r => (r.g.fogAM || 0) >= 3 || (r.g.fogPM || 0) >= 3).length} of ${n} days.`,
    rows.some(r => gpHead(r.g) != null) ? `Headache on ${rows.filter(r => gpHead(r.g) >= 1).length} of ${n} days, bad or terrible on ${rows.filter(r => gpHead(r.g) >= 2).length}.` : '',
    pulses.length ? `Pulse lying to standing (after 3 min): ${pulses.map(r => `${r.g.pl}→${r.g.ps}`).join(', ')}.` : '',
  ].filter(Boolean);
  const life = [
    slept.filter(r => r.sleep.bed).length ? `Bedtime on average ${avgT(slept.filter(r => r.sleep.bed).map(r => { const m = toMin(r.sleep.bed); return m < 720 ? m + 1440 : m; })).replace(/^(\d\d)/, h => pad(+h % 24))}. Awake in the night on ${slept.filter(r => r.sleep.wk).length} of ${slept.filter(r => r.sleep.bed).length} nights.` : '',
    slept.length ? `Sleep: ${fmtH(Math.round(avg(slept.map(r => r.sleep.h)) * 2) / 2)} a night on average (${slept.length} nights noted), under 6 hours on ${slept.filter(r => r.sleep.h < 6).length}.${rested.length ? ` Felt rested on average ${avg(rested).toFixed(1)} of 5.` : ''}` : '',
    eatDays.length ? `Eating: ${avg(eatDays.map(r => r.eats.length)).toFixed(1)} meals and snacks a day on average, 3 or more on ${eatDays.filter(r => r.eats.length >= 3).length} of ${eatDays.length} days${firsts.length ? `, first food on average at ${avgT(firsts)}` : ''}.${pauses ? ` Paused for a craving ${pauses} times.` : ''}` : '',
    topFeel.length ? `Feelings noted most: ${topFeel.join(', ')}.` : '',
    `Movement: moved on ${movedDays} of ${n} days${mins ? `, ${mins} minutes in total` : ''}.`,
    `Crafting (my way to relax): on ${craftDays} of ${n} days.`,
    ...rtGpLines(rows.map(r => r.k)),
  ].filter(Boolean);
  const lines = [`${ui.gpFrom ? `Since ${dfmt(parseKey(ui.gpFrom), { day: 'numeric', month: 'long' })}` : `Last ${ui.gpDays || 14} days`}, ${n} with notes${n ? ` (${dfmt(rows[0].dt, { day: 'numeric', month: 'long' })} to ${dfmt(rows[n - 1].dt, { day: 'numeric', month: 'long' })})` : ''}.`, ...body, ...life];
  const cyOn = cycleActive() && cycleStarts().length > 0, cyS = cyOn ? cycleStarts() : []; rows.forEach(r => { r.cday = cyOn ? cycleDayOf(r.k, cyS) : null; });
  const cell = v => `<td>${v}</td>`;
  const table = `<div class="gp-scroll"><table class="gp-table"><thead><tr><th>Day</th>${cyOn ? '<th>Cycle</th>' : ''}<th>Woke</th><th>Slept</th><th>Dizzy am/pm</th><th>Fog am/pm</th><th>Headache am/pm</th><th>Meals</th><th>Feelings</th><th>Moved</th><th>Craft</th></tr></thead><tbody>${rows.map(r => `<tr>${cell(esc(dfmt(r.dt, { weekday: 'short', day: 'numeric', month: 'short' })))}${cyOn ? cell(`${r.cday || '–'}${r.d.period ? ' 🩸' : ''}`) : ''}${cell(esc(wokeAt(r.d) || '–'))}${cell(r.sleep ? fmtH(r.sleep.h) : '–')}${cell(r.g.dizzy != null || r.g.dizzyPM != null ? `${r.g.dizzy ?? '–'}/${r.g.dizzyPM ?? '–'}` : '–')}${cell(`${r.g.fogAM || '–'}/${r.g.fogPM || '–'}`)}${cell(r.g.head != null || r.g.headPM != null ? `${r.g.head ?? '–'}/${r.g.headPM ?? '–'}` : '–')}${cell(r.eats.length || '–')}${cell(esc(r.moods.slice(0, 2).map(emoLabel).join(', ') || '–'))}${cell(r.moves.length ? esc(r.moves.map(m => m.mins ? `${m.mins}m` : '✓').join(' ')) : '–')}${cell(r.crafted ? '✓' : '–')}</tr>`).join('')}</tbody></table></div>`;
  const notes = rows.filter(r => r.g.note).map(r => `<li>${esc(dfmt(r.dt, { day: 'numeric', month: 'short' }))}: ${esc(r.g.note)}</li>`).join('');
  return { lines, body, life, html: `<div class="gp-sum"><h1>Notes for my GP</h1><p class="gp-sub">${esc(lines[0])}</p>${gpQs().length ? `<h2>My questions</h2><ol>${gpQs().map(q => `<li>${esc(q.t)}</li>`).join('')}</ol>` : ''}<h2>Symptoms</h2><ul>${body.map(l => `<li>${esc(l)}</li>`).join('')}</ul><h2>Daily life</h2><ul>${life.map(l => `<li>${esc(l)}</li>`).join('')}</ul>${table}${cyOn ? `<h2>Cycle</h2>${cycleHtml(true)}` : ''}${notes ? `<h2>My notes</h2><ul>${notes}</ul>` : ''}<h2>Sources</h2><ul class="gp-srclist">${GP_SRC.map(([l, u]) => `<li>${esc(l)}: <a href="${u}" target="_blank" rel="noopener">${u.replace('https://www.', '')}</a></li>`).join('')}</ul><p class="gp-foot">My own daily notes from the Rhythm app, written down to make the appointment easier. Not a diagnosis.</p></div>` };
}
function gpSummaryText() {
  const { lines } = gpSummaryHtml(), rows = gpRows().filter(r => Object.keys(r.g).length || r.d.period || r.sleep || r.eats.length || r.moods.length || r.moves.length || r.crafted);
  const cyOn = cycleActive() && cycleStarts().length > 0, cyS = cyOn ? cycleStarts() : [];
  return ['Notes for my GP', '', ...(gpQs().length ? ['My questions:', ...gpQs().map((q, i) => `${i + 1}. ${q.t}`), ''] : []), ...lines.map(l => '• ' + l), ...(cyOn ? ['', 'Cycle:', ...cycleText().map(l => '• ' + l)] : []), '', ...rows.map(r => `${dfmt(r.dt, { weekday: 'short', day: 'numeric', month: 'short' })}${cyOn && cycleDayOf(r.k, cyS) ? ` (cycle day ${cycleDayOf(r.k, cyS)}${r.d.period ? ', period' : ''})` : ''}: ${r.sleep && r.sleep.bed ? `bed ${r.sleep.bed}, ` : ''}woke ${wokeAt(r.d) || '–'}, slept ${r.sleep ? fmtH(r.sleep.h) : '–'}${r.sleep && r.sleep.wk ? ` (awake ${SL_WK[r.sleep.wk].toLowerCase()} in the night)` : ''}, standing: ${r.g.dizzy != null ? GP_DIZZY[r.g.dizzy].toLowerCase() : '–'}, fog ${r.g.fogAM || '–'}/${r.g.fogPM || '–'}${r.g.head ? `, ${GP_HEAD[r.g.head].toLowerCase()} headache` : ''}, ate ${r.eats.length}×, ${r.moods.length ? 'felt ' + r.moods.slice(0, 2).map(emoLabel).join(' and ') + ', ' : ''}${r.moves.length ? 'moved, ' : ''}${r.crafted ? 'crafted' : 'no crafting'}${r.g.note ? `. ${r.g.note}` : ''}`), '', 'Sources (thuisarts.nl):', ...GP_SRC.map(([l, u]) => `• ${l}: ${u}`)].join('\n');
}
function gpQsEditor() {
  return `<div class="gp-qs"><b>❓ Questions for your GP</b>${gpQs().length ? `<ul>${gpQs().map(q => `<li><span>${esc(q.t)}</span><button class="linkbtn" data-act="gpq-del" data-id="${esc(q.id)}" aria-label="Remove question">×</button></li>`).join('')}</ul>` : '<p class="hint" style="margin:4px 0">Write them down whenever they come up. They print at the top.</p>'}<div class="inline"><input class="input" id="gpq-in" maxlength="300" placeholder="e.g. Could my iron be low?"><button class="btn" data-act="gpq-add">Add</button></div></div>`;
}
// The cycle lives inside Sleep & body: a fold with where you are, the phases and how they change you.
function cycleFold() {
  const ci = cyInfo();
  return `<details class="cy-fold" id="cy-fold" ${ui.cyFold ? 'open' : ''}><summary><span>🩸 Cycle</span><small>${ci.n ? `day ${ci.n} · ${PH[ci.phase].name.toLowerCase()} phase${ci.late ? ` · ${ci.late} days later than usual` : ''}` : 'log bleeding days to start'}</small></summary>
    <div class="act-row" style="margin:8px 0"><button class="btn sm" data-act="cy-log">Log bleeding days</button></div>${renderCycle()}</details>`;
}
function gpSheet() {
  if (sheet.kind === 'gplog') { const d = state.days[keyOf(today())] || {}; return ['😴 Sleep & body · today', `<p class="lead">A few taps, only what you remember. Skip anything.</p>${sleepForm(keyOf(today()))}<h3 class="sl-h">🩺 Body</h3>${gpForm(d)}${cycleActive() ? cycleFold() : ''}${sheetFold('gp-qs', '❓ Questions for your GP', gpQs().length ? plural(gpQs().length, 'question') : 'write them down when they come up', gpQsEditor())}${gpSources()}`, '<span class="spacer"></span><button class="btn primary" data-act="close">Done</button>']; }
  const { html } = gpSummaryHtml();
  return ['🩺 For your huisarts', `<div class="chips" style="margin-bottom:6px">${[14, 30, 60].map(n => `<button class="chip ${!ui.gpFrom && (ui.gpDays || 14) === n ? 'on' : ''}" data-act="gp-days" data-v="${n}">Last ${n} days</button>`).join('')}</div><label class="gp-from">Or from <input class="input" type="date" data-gpfrom="1" max="${keyOf(today())}" value="${esc(ui.gpFrom || '')}"></label>${gpQsEditor()}${html}<p class="hint">Tip: write down your questions too, and bring a list of anything you take (medicines, supplements, caffeine).</p>`,
    '<button class="btn" data-act="gp-copy">Copy as text</button><span class="spacer"></span><button class="btn primary" data-act="gp-print">Print or save PDF</button>'];
}
