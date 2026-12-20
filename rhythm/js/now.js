'use strict';
/* ---------- Roadmap "Now": playbook, cycle heads-up, usual meal, meal photos, Pom remembers,
   notifications, backup file, GP page ----------
   Small things that belong to this phone only (notification choices, what was dismissed) live in
   localStorage under "rhythm.now". Meal photos and the backup file's handle live in the
   "rhythm-now" database. Meal photos travel along in every backup. */
const NW_KEY = 'rhythm.now';
const NW = (() => { try { const o = JSON.parse(localStorage.getItem(NW_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (_) { return {}; } })();
const nwSave = () => { try { localStorage.setItem(NW_KEY, JSON.stringify(NW)); } catch (_) {} };
const nwRedraw = () => { if (sheet) { sheet.keepScroll = true; renderSheet(); } else render(); };

/* ---- The "rhythm-now" database: meal photos and the backup file handle ---- */
function nwDb(stores, mode, fn) {
  return new Promise(resolve => {
    let req; try { req = indexedDB.open('rhythm-now', 1); } catch (_) { return resolve(null); }
    req.onupgradeneeded = () => { const db = req.result; for (const n of ['kv', 'photos']) if (!db.objectStoreNames.contains(n)) db.createObjectStore(n); };
    req.onerror = () => resolve(null);
    req.onsuccess = () => { const db = req.result; let out = null;
      try { const tx = db.transaction(stores, mode); fn(tx, v => { out = v; }); tx.oncomplete = () => { db.close(); resolve(out); }; tx.onerror = tx.onabort = () => { db.close(); resolve(null); }; }
      catch (_) { db.close(); resolve(null); } };
  });
}
const kvGetNw = k => nwDb(['kv'], 'readonly', (tx, set) => { const r = tx.objectStore('kv').get(k); r.onsuccess = () => set(r.result); });
const kvSetNw = (k, v) => nwDb(['kv'], 'readwrite', tx => { if (v == null) tx.objectStore('kv').delete(k); else tx.objectStore('kv').put(v, k); });

/* ================= 1. Craving playbook ================= */
// The three ways that helped you most (used, and ticked as "what helped"), ready to start for 10 minutes.
function playbook() { const sc = waysScore(); return Object.keys(WAYS).filter(k => sc[k] >= 2).sort((a, b) => sc[b] - sc[a]).slice(0, 3); }
function playbookHtml() {
  const pb = playbook(), wayHelps = new Set(Object.values(WAY_HELP));
  const other = helpCounts().filter(([h, n]) => !wayHelps.has(h) && h !== 'other' && n >= 2).slice(0, 2);
  const also = other.length ? `<p class="pb-also">Also helped: ${other.map(([h, n]) => `${HELP[h][1]} ${esc(HELP[h][2].toLowerCase())} <small>(${n}×)</small>`).join(' · ')}</p>` : '';
  if (!pb.length) return `<div class="pb-box empty"><b>📖 Your playbook</b><small>After a pause, tick what helped. Your three best ways will wait here, ready to start for 10 minutes.</small>${also}</div>`;
  return `<div class="pb-box"><b>📖 Your playbook</b><small>What helped you most before. One tap starts it for 10 minutes, then I'll check how you are.</small>
    <div class="pb-list">${pb.map((k, i) => { const [e, l, h] = WAYS[k]; return `<button class="pb-way" data-act="nw-pb" data-v="${k}"><span class="e">${e}</span><span class="t"><b>${i + 1}. ${esc(l)}</b><small>${esc(h)}</small></span><em>10 min</em></button>`; }).join('')}</div>${also}</div>`;
}
function playbookStart(k) {
  if (!WAYS[k] || !sheet || sheet.kind !== 'pause') return;
  stopTimer(); sheet.dur = 10; sheet.p.way = k; sheet.step = 'surf'; if (sheet.p.hungry == null) sheet.p.hungry = 'no'; startTimer();
}

/* ================= 2. Cycle heads-up ================= */
// Looks at your last full cycle: if the days just ahead of you had more cravings, short nights or hard
// moods then, it says so a few days early. A heads-up, never a forecast.
function cycleHeadsUp() {
  if (typeof cycleActive !== 'function' || !cycleActive()) return null;
  return memo('nw-cyh', () => {
    const ci = cyInfo(); if (!ci.n || ci.starts.length < 2) return null;
    const st = ci.starts, s0 = st[st.length - 2], len = kDiff(s0, st[st.length - 1]); if (len < 15 || len > 60) return null;
    const flag = [], cr = [];
    for (let j = 1; j <= len; j++) { const d = state.days[keyOf(addDays(parseKey(s0), j - 1))] || {};
      cr[j] = (d.pauses || []).length + (d.resets || []).length;
      flag[j] = { c: cr[j] > 0, s: !!isShort(d.sleep), m: (d.checkins || []).some(c => c.emotions.some(w => EMO[w] === 'blue' || EMO[w] === 'red')) }; }
    const base = cr.slice(1).reduce((a, b) => a + b, 0) / len;
    const hot = j => flag[j] && ((flag[j].c && cr[j] >= Math.max(1, base * 1.2)) || (flag[j].s && flag[j].m));
    // the window: today up to 5 days ahead
    const n = ci.n, js = []; for (let j = n; j <= Math.min(len, n + 5); j++) if (hot(j)) js.push(j);
    if (js.length < 2) return null;
    const a = js[0], b = js[js.length - 1], f = { c: 0, s: 0, m: 0 };
    for (let j = a; j <= b; j++) for (const x of ['c', 's', 'm']) if (flag[j][x]) f[x]++;
    const what = [f.c ? 'more cravings' : '', f.s ? 'shorter nights' : '', f.m ? 'harder moods' : ''].filter(Boolean);
    return { a, b, n, inDays: a - n, what, start: ci.last, tip: f.c ? 'Keep your snacks regular and your playbook close.' : 'Plan an early night and something kind for yourself.' };
  });
}
function cycleHeadsCard() {
  const h = cycleHeadsUp(); if (!h) return '';
  const id = `${h.start}:${h.a}`; if (NW.cyhSeen === id) return '';
  const when = h.inDays <= 0 ? 'That starts today.' : h.inDays === 1 ? 'That starts tomorrow.' : `That's in ${h.inDays} days.`;
  const what = h.what.length > 1 ? `${h.what.slice(0, -1).join(', ')} and ${h.what[h.what.length - 1]}` : h.what[0];
  return `<section class="card nw-card cyh"><span class="nw-ico" aria-hidden="true">🍂</span><div><small>Heads-up from your last cycle</small>
    <b>Days ${h.a} to ${h.b} had ${esc(what)}.</b><p>You're on day ${h.n}. ${when} ${esc(h.tip)}</p>
    <div class="btn-row"><button class="btn sm" data-act="pause">📖 My playbook</button><button class="btn sm soft" data-act="nw-cyh-ok" data-v="${esc(id)}">Thanks</button></div></div></section>`;
}

/* ================= 3. Smart usual meal ================= */
// The meal you usually have in this slot: the same set of foods, counted over 60 days, more weight for
// the same weekday and the last three weeks. Shown when it happened at least twice.
function usualMeal(slot) {
  if (!slot || slot === 'extra') return null;
  const t0 = today(), wd = t0.getDay(), c = new Map();
  for (let i = 1; i <= 60; i++) { const dt = addDays(t0, -i), d = state.days[keyOf(dt)], e = d && d.meals && d.meals[slot];
    if (!e || !(e.items || []).length) continue;
    const key = e.items.map(x => x.name.toLowerCase()).sort().join('|'), same = dt.getDay() === wd;
    const o = c.get(key) || { w: 0, n: 0, same: 0, items: e.items }; o.w += (same ? 2 : 1) * (i <= 21 ? 1.5 : 1); o.n++; if (same) o.same++; c.set(key, o); }
  const best = [...c.values()].sort((a, b) => b.w - a.w)[0];
  return best && best.n >= 2 ? best : null;
}
function usualHtml() {
  if (!sheet || sheet.kind !== 'meal' || sheet.f.items.length || sheet.f.photo) return '';
  const u = usualMeal(sheet.slot); if (!u) return '';
  const m = mealDef(sheet.slot), day = u.same >= 2 ? dfmt(today(), { weekday: 'long' }) + ' ' : '';
  return `<button type="button" class="nw-usual" data-act="nw-usual"><span class="e">⚡</span><span><small>Your usual ${esc(day)}${esc(m.name.toLowerCase())}</small><b>${esc(u.items.map(itemLabel).join(', '))}</b></span><em>Log it</em></button>`;
}
function usualLog() {
  const u = usualMeal(sheet.slot); if (!u) return;
  sheet.f.items = u.items.map(i => { const o = { name: i.name, kcal: i.kcal }; if (i.n) o.n = i.n; if (i.p) o.p = i.p; return o; });
  saveMeal();
}

/* ================= 4. Meal photo log ================= */
// A meal can be just a photo: no foods or amounts needed. The photo is made small (900 px) before it is kept.
const mpUrls = new Map();
function mpGet(id) {
  if (mpUrls.has(id)) return Promise.resolve(mpUrls.get(id));
  return nwDb(['photos'], 'readonly', (tx, set) => { const r = tx.objectStore('photos').get(id); r.onsuccess = () => set(r.result); })
    .then(b => { const u = b instanceof Blob ? URL.createObjectURL(b) : null; if (u) mpUrls.set(id, u); return u; });
}
async function mpShrink(file) {
  const bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); });
  const sc = Math.min(1, 900 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
  cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc); cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  URL.revokeObjectURL(bmp.src);
  return new Promise(res => cv.toBlob(res, 'image/jpeg', 0.8));
}
async function mpAdd(file) {
  if (!file || !sheet || sheet.kind !== 'meal') return;
  const s0 = sheet; let blob; try { blob = await mpShrink(file); } catch (_) { return toast('That photo could not be read.'); }
  const id = 'mp-' + uid(); const ok = await nwDb(['photos'], 'readwrite', tx => tx.objectStore('photos').put(blob, id));
  if (ok === null && !(await mpGet(id))) return toast('The photo could not be kept on this phone.');
  if (sheet !== s0) return;
  sheet.f.photo = id; sheet.keepScroll = true; renderSheet(); toast('📷 Photo added');
}
function mpBox() {
  const f = sheet.f;
  if (f.photo) { mpGet(f.photo).then(u => { const el = document.getElementById('mp-img'); if (el && u) el.src = u; });
    return `<div class="mp-box has"><img id="mp-img" alt="Photo of this meal"><div><b>📷 Your photo</b><small>That's enough. Foods and amounts are optional.</small><button type="button" class="linkbtn" data-act="nw-mp-del">Remove photo</button></div></div>`; }
  return `<label class="mp-box"><span class="e">📷</span><span><b>Just a photo</b><small>No foods or amounts, for days when counting is too much</small></span><input type="file" accept="image/*" capture="environment" data-nw-photo hidden></label>`;
}
// Every meal photo, as data links, for the backup.
function mpAll() {
  return nwDb(['photos'], 'readonly', (tx, set) => { const out = [], cur = tx.objectStore('photos').openCursor();
    cur.onsuccess = () => { const c = cur.result; if (c) { if (c.value instanceof Blob) out.push([String(c.key), c.value]); c.continue(); } else set(out); }; })
    .then(list => Promise.all((list || []).map(([k, b]) => new Promise(r => { const fr = new FileReader(); fr.onload = () => r([k, fr.result]); fr.onerror = () => r(null); fr.readAsDataURL(b); }))))
    .then(pairs => Object.fromEntries(pairs.filter(Boolean)));
}
async function mpWrite(ph) {
  const ent = Object.entries(ph || {}).filter(([k, v]) => /^mp-[\w-]{4,60}$/.test(k) && typeof v === 'string' && v.startsWith('data:image/'));
  if (!ent.length) return 0;
  const blobs = await Promise.all(ent.map(async ([k, v]) => [k, await (await fetch(v)).blob()]));
  await nwDb(['photos'], 'readwrite', tx => blobs.forEach(([k, b]) => tx.objectStore('photos').put(b, k)));
  blobs.forEach(([k]) => mpUrls.delete(k));
  return blobs.length;
}

/* ================= 5. Pom remembers ================= */
// One real moment from the past: a week, two weeks, a month, three months, half a year or a year ago today.
// Otherwise the last finished craft project in the past two months.
function pomMemory() {
  return memo('nw-mem' + (cb ? 1 : 0), () => {
    const t0 = today(), C = [], ago = n => ({ 7: 'A week ago', 14: 'Two weeks ago', 30: 'A month ago', 91: 'Three months ago', 182: 'Half a year ago', 365: 'A year ago today' })[n];
    const done = cb && Array.isArray(cb.projects) ? cb.projects.filter(p => p.status === 'done' && isKey(p.endDate)) : [];
    for (const n of [7, 14, 30, 91, 182, 365]) {
      const k = keyOf(addDays(t0, -n)), d = state.days[k] || {}, A = ago(n);
      done.filter(p => p.endDate === k).forEach(p => C.push([9, `${A} you finished ${p.title ? `the ${p.title}` : 'a craft project'}.`]));
      (d.pauses || []).forEach(p => { if (p.u1 && p.u2 && p.u2 < p.u1) C.push([7, `${A} you paused for a craving and it went from ${p.u1} to ${p.u2}.`]); else if (p.choice && p.choice !== 'eat') C.push([4, `${A} you paused for a craving and chose for yourself.`]); });
      (d.moves || []).filter(m => m.mins >= 30).slice(0, 1).forEach(m => C.push([5, m.type === 'walk' ? `${A} you went for a ${m.mins}-minute walk.` : `${A} you did ${m.mins} minutes of ${m.label.toLowerCase()}.`]));
      if (d.sleep && d.sleep.h >= 7.5 && (d.sleep.r || 0) >= 4) C.push([4, `${A} you slept ${fmtH(d.sleep.h)} and woke up rested.`]);
      const good = (d.checkins || []).flatMap(c => c.emotions).find(w => EMO[w] === 'yellow' || EMO[w] === 'green'); if (good) C.push([3, `${A} you felt ${emoLabel(good)}.`]);
      (state.gifts || []).filter(g => g.got && keyOf(new Date(g.got)) === k).slice(0, 1).forEach(g => C.push([6, `${A} ${g.from && g.from.name ? g.from.name : 'someone'} sent you ${g.kind === 'gift' && g.item ? `a ${g.item.name.toLowerCase()}` : 'a note'}.`]));
      const e = cbDay(k), wp = e && (e.projects || []).map(cbProject).find(Boolean); if (wp && wp.title) C.push([3, `${A} you were working on the ${wp.title}.`]);
    }
    if (!C.length) { const p = done.filter(x => kDiff(x.endDate, keyOf(t0)) <= 60 && kDiff(x.endDate, keyOf(t0)) >= 3).sort((a, b) => b.endDate.localeCompare(a.endDate))[0];
      if (p) { const n = kDiff(p.endDate, keyOf(t0)); C.push([5, `${n >= 14 ? `${Math.round(n / 7)} weeks` : `${n} days`} ago you finished ${p.title ? `the ${p.title}` : 'a craft project'}.`]); } }
    if (!C.length) return null;
    const top = Math.max(...C.map(c => c[0])), best = C.filter(c => c[0] === top);
    return best[Math.floor(hash01(keyOf(t0), 77) * best.length)][1];
  });
}
function memoryCard(where) {
  if (!pomOn()) return '';
  const m = pomMemory(); if (!m) return '';
  if (where === 'today' && NW.memSeen === keyOf(today())) return '';
  return `<section class="card nw-card pom-mem">${pomSvg(44, 'joy')}<div><small>${esc(pomName())} remembers</small><b>${esc(m)}</b></div>${where === 'today' ? '<button class="x-btn" data-act="nw-mem-ok" aria-label="Hide for today">×</button>' : ''}</section>`;
}

/* ================= 6. Notifications ================= */
// While Rhythm is open or was used recently, it can show phone notifications by itself: good morning,
// wind-down, and a gentle "have you eaten?" after a long gap. The calendar events stay the sure way
// for alarms when the app has been closed for a long time.
const remCan = () => 'Notification' in window;
const remOn = () => remCan() && Notification.permission === 'granted' && NW.rem && NW.rem.on;
function remSettingsHtml() {
  if (!remCan()) return '<p class="hint" style="margin:8px 0 0">This browser can\'t show notifications. The calendar reminders above still work.</p>';
  const R = NW.rem || {}, on = remOn(), denied = Notification.permission === 'denied';
  const tog = (k, l, sub) => `<label class="toggle"><input type="checkbox" data-nw-rem="${k}" ${R[k] !== false ? 'checked' : ''} ${on ? '' : 'disabled'}><span>${l}<small>${sub}</small></span></label>`;
  return `<div class="rem-box nw-rem"><b>🔔 Notifications from Rhythm</b><p class="hint" style="margin:4px 0 8px">Rhythm taps you on the shoulder by itself while it's open or was used recently. For alarms that always ring, also add the calendar reminders.</p>
    ${denied ? '<p class="hint">Notifications are blocked for Rhythm. Allow them in your browser\'s site settings, then come back here.</p>' : on ? '<button class="btn sm" data-act="nw-rem-off">Turn notifications off</button> <button class="btn sm soft" data-act="nw-rem-test">Send a test</button>' : '<button class="btn sm primary" data-act="nw-rem-on">Turn on notifications</button>'}
    ${tog('wake', `🌅 Good morning at ${state.settings.windDown.wake}`, 'With a link to your morning routine')}
    ${tog('wind', `🌙 Wind-down at ${hmBefore(state.settings.windDown.bed, state.settings.windDown.win)}`, 'When your evening window starts')}
    ${tog('eat', '🍽️ "Have you eaten?"', `After ${plural(state.settings.gapHours, 'hour')} without food, at most twice a day. A snack counts.`)}</div>`;
}
async function remShow(title, body, tag) {
  const opt = { body, tag, icon: 'icon-v2-192.png', badge: 'icon-v2-192.png', data: { url: './rhythm.html' } };
  try { const r = navigator.serviceWorker && await Promise.race([navigator.serviceWorker.ready, new Promise(res => setTimeout(() => res(null), 1500))]); if (r) return r.showNotification(title, opt); } catch (_) {}
  try { new Notification(title, opt); } catch (_) {}
}
function remTick() {
  if (!remOn() || !booted || storeLocked) return;
  const R = NW.rem, S = state.settings, k = keyOf(today()), now = nowMin(), F = NW.fired && NW.fired.k === k ? NW.fired : (NW.fired = { k, ids: [] });
  const once = (id, from, title, body) => { if (F.ids.includes(id)) return; if (now < from || now > from + 45) return; F.ids.push(id); nwSave(); if (document.hidden) remShow(title, body, 'rhythm-' + id); };
  const name = pomOn() ? pomName() : 'Rhythm';
  if (R.wake !== false) once('wake', toMin(S.windDown.wake) ?? 420, '🌅 Good morning', `${name} says good morning. Daylight and breakfast are a kind start.`);
  if (R.wind !== false && S.windDown.on) once('wind', toMin(hmBefore(S.windDown.bed, S.windDown.win)) ?? 1320, '🌙 Time to wind down', `Bedtime is at ${S.windDown.bed}. Your evening routine is ready.`);
  if (R.eat !== false) {
    const d = state.days[k] || {}, last = lastAteMin(d), wake = toMin(S.windDown.wake) ?? 420, bed = toMin(S.windDown.bed) ?? 1380, gap = S.gapHours * 60;
    const since = last != null ? last : wake + 60, eats = F.ids.filter(x => x.startsWith('eat')).length;
    if (now - since >= gap && now < bed - 60 && eats < 2 && !F.ids.includes('eat@' + since)) { F.ids.push('eat@' + since); nwSave(); if (document.hidden) remShow('🍽️ Have you eaten?', `${last != null ? `It's been ${fmtGap(now - since)}.` : 'Nothing logged yet today.'} A small snack counts. ${name} is rooting for you.`, 'rhythm-eat'); }
  }
}
async function remTurnOn() {
  if (!remCan()) return;
  let p = Notification.permission; if (p !== 'granted') { try { p = await Notification.requestPermission(); } catch (_) {} }
  if (p !== 'granted') { toast('Notifications were not allowed.'); return nwRedraw(); }
  NW.rem = Object.assign({ wake: true, wind: true, eat: true }, NW.rem || {}, { on: true }); NW.fired = { k: keyOf(today()), ids: [] };
  // Moments that already passed today don't ring late.
  const now = nowMin(), S = state.settings; if (now > (toMin(S.windDown.wake) ?? 420)) NW.fired.ids.push('wake'); if (now > (toMin(hmBefore(S.windDown.bed, S.windDown.win)) ?? 1320)) NW.fired.ids.push('wind');
  nwSave(); toast('🔔 Notifications on'); nwRedraw();
}

/* ================= 7. Automatic backup to a file ================= */
// Pick a file once (in Files, Drive or a folder on your computer); Rhythm then writes the full backup
// into it every day when it opens. Works where the browser lets a page write files (Chrome on a computer,
// and newer Chrome on Android).
const fbCan = () => typeof window.showSaveFilePicker === 'function';
let fbHandle = null, fbNeedsTap = false;
async function fbLoad() { if (!fbCan()) return null; fbHandle = await kvGetNw('backupFile'); return fbHandle; }
async function fbPick() {
  let h; try { h = await window.showSaveFilePicker({ suggestedName: 'rhythm-backup.json', types: [{ description: 'Rhythm backup', accept: { 'application/json': ['.json'] } }] }); }
  catch (e) { if (e && e.name !== 'AbortError') toast('That place could not be used. Try another folder.'); return; }
  fbHandle = h; await kvSetNw('backupFile', h); await fbWrite(true);
}
async function fbWrite(interactive) {
  if (!fbHandle) return false;
  try {
    let p = await fbHandle.queryPermission({ mode: 'readwrite' });
    if (p !== 'granted' && interactive) p = await fbHandle.requestPermission({ mode: 'readwrite' });
    if (p !== 'granted') { fbNeedsTap = true; return false; }
    const o = await buildBackup(), w = await fbHandle.createWritable(); await w.write(JSON.stringify(o)); await w.close();
    fbNeedsTap = false; NW.fileAt = o.exportedAt; NW.fileName = fbHandle.name; nwSave();
    state.settings.lastExport = o.exportedAt; save();
    if (interactive) toast(`💾 Backup saved to ${fbHandle.name}`);
    return true;
  } catch (e) { fbNeedsTap = true; if (interactive) toast('The backup file could not be written. Choose it again.'); return false; }
}
async function fbStop() { fbHandle = null; fbNeedsTap = false; delete NW.fileAt; delete NW.fileName; nwSave(); await kvSetNw('backupFile', null); toast('Automatic backup file stopped'); nwRedraw(); }
const fbReady = () => !!fbHandle;
function fbSettingsHtml() {
  if (!fbCan()) return '<h3 class="auto-h">Automatic backup file</h3><p class="hint" style="margin:0 0 6px">This browser can\'t save a file by itself, so Rhythm reminds you once a week instead. On a computer with Chrome or Edge, or a newer Chrome on Android, Rhythm can keep a backup file up to date every day.</p>';
  if (!fbHandle) return `<h3 class="auto-h">Automatic backup file</h3><p class="hint" style="margin:0 0 6px">Choose a file once, in Drive, Files or a folder. Rhythm then saves the full backup into it every day when you open it, and the weekly reminder goes away.</p><button class="btn sm primary" data-act="nw-fb-pick">📁 Choose a backup file</button>`;
  return `<h3 class="auto-h">Automatic backup file</h3><p class="hint" style="margin:0 0 6px">Saving to <b>${esc(fbHandle.name)}</b> every day.${NW.fileAt ? ` Last saved ${esc(dfmt(new Date(NW.fileAt), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}.` : ''}${fbNeedsTap ? ' The browser asks you to allow it again.' : ''}</p>
    <div class="btn-row"><button class="btn sm ${fbNeedsTap ? 'primary' : ''}" data-act="nw-fb-write">💾 Save now</button><button class="btn sm" data-act="nw-fb-pick">Change file</button><button class="btn sm soft" data-act="nw-fb-stop">Stop</button></div>`;
}

/* ================= 8. GP summary as a printable page ================= */
function gpPrintHtml() {
  const { html } = gpSummaryHtml(), n = gpSpan(), to = today(), from = addDays(to, -(n - 1)), d = dt => dfmt(dt, { day: 'numeric', month: 'long', year: 'numeric' });
  const qs = gpQs();
  return `<div class="gp-print"><header><h1>Notes for my GP</h1><p>${esc(d(from))} to ${esc(d(to))} · ${plural(n, 'day')} · made with Rhythm on ${esc(d(new Date()))}</p></header>
    ${qs.length ? `<section class="gp-pq"><h2>My questions</h2><ol>${qs.map(q => `<li>${esc(q.t)}</li>`).join('')}</ol></section>` : ''}
    ${html}<footer>Kept by me, day by day, on my own phone. Numbers are what I noted, not measured by a device.</footer></div>`;
}
function gpPrint() {
  let pr = document.getElementById('print-root'); if (!pr) { pr = document.createElement('div'); pr.id = 'print-root'; document.body.append(pr); }
  pr.innerHTML = gpPrintHtml();
  const t = document.title; document.title = `GP notes ${keyOf(today())}`; window.print(); setTimeout(() => { document.title = t; }, 1000);
}

/* ---------- Clicks and changes ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="nw-"]'); if (!t) return;
  const v = t.dataset.v;
  switch (t.dataset.act) {
    case 'nw-pb': playbookStart(v); break;
    case 'nw-cyh-ok': NW.cyhSeen = v; nwSave(); render(); break;
    case 'nw-usual': usualLog(); break;
    case 'nw-mp-del': if (sheet && sheet.f) { delete sheet.f.photo; sheet.keepScroll = true; renderSheet(); } break;
    case 'nw-mem-ok': NW.memSeen = keyOf(today()); nwSave(); render(); break;
    case 'nw-rem-on': remTurnOn(); break;
    case 'nw-rem-off': NW.rem = Object.assign({}, NW.rem, { on: false }); nwSave(); nwRedraw(); toast('Notifications off'); break;
    case 'nw-rem-test': remShow('🔔 Rhythm', `${pomOn() ? pomName() : 'Rhythm'} says hi. This is how a reminder looks.`, 'rhythm-test'); break;
    case 'nw-fb-pick': fbPick().then(nwRedraw); break;
    case 'nw-fb-write': (fbHandle ? fbWrite(true) : Promise.resolve(exportBackup(true))).then(nwRedraw); break;
    case 'nw-fb-stop': fbStop(); break;
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.matches && t.matches('[data-nw-photo]')) { mpAdd(t.files && t.files[0]); t.value = ''; }
  if (t.matches && t.matches('[data-nw-rem]')) { NW.rem = Object.assign({}, NW.rem, { [t.dataset.nwRem]: t.checked }); nwSave(); }
});

/* ---------- Start: runs once your days and Craft are loaded ---------- */
function nowBoot() {
  takeInbox();
  fbLoad().then(h => { if (h && (!NW.fileAt || keyOf(new Date(NW.fileAt)) !== keyOf(today()))) fbWrite(false).then(() => { if (!sheet && ui.view === 'settings') render(); }); });
  remTick(); setInterval(remTick, 60000);
  document.addEventListener('visibilitychange', remTick);
}
