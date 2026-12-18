// Esmee-o-sphere: overview of my apps, their daily actions and stats.
// Tracker data lives in this browser's localStorage. Connected apps on the
// same site (Rhythm and its Craft page) are only READ, never written to.

const STORAGE_KEY = "esmee-o-sphere:v1";
const COLORS = ["#d9603b", "#3f8f6b", "#4a74c9", "#b5539b", "#d6a531", "#6b5bd1"];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const AUTO_WINDOW_DAYS = 120;      // how far back auto-ticks are kept in sync
const BACKUP_EVERY_DAYS = 14;      // nudge to export after this many days

/* ---------------- Dates ---------------- */
const pad = n => String(n).padStart(2, "0");
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const today0 = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const wdIndex = d => (d.getDay() + 6) % 7;                 // Mon = 0 … Sun = 6
const mondayOf = d => addDays(d, -wdIndex(d));
const daysBetween = (a, b) => Math.round((b - a) / 86400000);
const uid = () => Math.random().toString(36).slice(2, 10);
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

/* ---------------- Connected apps ---------------- */
const SOURCES = {
  craftboard: {
    name: "Craft",
    url: "rhythm/craft.html",
    rules: [["cb.checkin", "Checked in today"], ["cb.worked", "Worked on a project"]],
    shortcuts: [["Check in", "?checkin=1"], ["Quick add", "?quick=1"], ["New idea", "?new=idea"]],
  },
  calorie: {
    name: "Rhythm",
    url: "rhythm/rhythm.html",
    rules: [["cal.logged", "Logged any food"], ["cal.meals", "Breakfast, lunch and dinner logged"], ["rh.feel", "Noted how I felt"], ["rh.move", "Moved today"], ["rh.sleep", "Logged my sleep"]],
    shortcuts: [["Open Rhythm", ""]],
  },
};
const RULE_LABEL = Object.fromEntries(Object.values(SOURCES).flatMap(s => s.rules));

// Data read from the connected apps; null = not available (yet).
const ext = { craftboard: null, calorie: null };

// Food, feelings, moving and sleep come from Rhythm, which replaced the Calorie tracker. Days from
// before Rhythm still come from the old Calorie tracker data when it is on this phone.
async function readCalorie() {
  let old = null;
  try {
    const s = JSON.parse(localStorage.getItem("calorie-tracker.v1") || "null");
    if (s && s.days && typeof s.days === "object") old = s;
  } catch (_) { /* unreadable: ignore */ }
  const rhythm = await readRhythmDays();
  if (!old && !rhythm) return null;
  const days = Object.assign({}, old ? old.days : {});
  for (const [k, d] of Object.entries(rhythm || {})) {
    const entries = [];
    const add = (slot, e) => { if (e && typeof e === "object") entries.push({ slot, kcal: (Array.isArray(e.items) ? e.items : []).reduce((a, i) => a + (Number(i && i.kcal) || 0) * (Number(i && i.n) || 1), 0) }); };
    for (const [slot, e] of Object.entries(d && d.meals || {})) add(slot, e);
    for (const e of Array.isArray(d && d.extra) ? d.extra : []) add("extra", e);
    if (entries.length) days[k] = { entries };
  }
  return { days, rdays: rhythm || {} };
}

// Rhythm keeps small things in localStorage and its days in IndexedDB ("rhythm-data", one record per
// month). Read-only: if the database doesn't exist the open is aborted, so none is created.
function readRhythmDays() {
  let meta = null;
  try { meta = JSON.parse(localStorage.getItem("rhythm.v1") || "null"); } catch (_) { /* unreadable */ }
  const own = meta && meta.days && typeof meta.days === "object" ? meta.days : {};
  return new Promise(resolve => {
    // If Rhythm's days are in the database and it can't be read, say "not available" (null) rather
    // than "nothing logged", so no ticks are taken away.
    const done = months => resolve(months ? Object.assign({}, months, own) : meta && meta.daysIn !== "idb" ? own : null);
    if (!("indexedDB" in window)) return done(null);
    let req;
    try { req = indexedDB.open("rhythm-data"); } catch (_) { return done(null); }
    req.onupgradeneeded = () => { try { req.transaction.abort(); } catch (_) { /* ignore */ } };
    req.onerror = () => done(null);
    req.onblocked = () => done(null);
    req.onsuccess = () => {
      const db = req.result, out = {};
      try {
        const c = db.transaction("months", "readonly").objectStore("months").openCursor();
        c.onsuccess = () => {
          const cur = c.result;
          if (cur) { try { Object.assign(out, JSON.parse(cur.value)); } catch (_) { /* skip a broken month */ } cur.continue(); }
          else { db.close(); done(out); }
        };
        c.onerror = () => { db.close(); done(null); };
      } catch (_) { db.close(); done(null); }
    };
  });
}

// Opens Craftboard's IndexedDB read-only. If the database doesn't exist yet the
// open is aborted, so we never create an empty one that would confuse Craftboard.
function readCraftboard() {
  return new Promise(resolve => {
    if (!("indexedDB" in window)) return resolve(null);
    let req;
    try { req = indexedDB.open("craftboard"); } catch (_) { return resolve(null); }
    req.onupgradeneeded = () => { try { req.transaction.abort(); } catch (_) { /* ignore */ } };
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
    req.onsuccess = () => {
      const db = req.result;
      try {
        const get = db.transaction("kv", "readonly").objectStore("kv").get("state");
        get.onsuccess = () => { db.close(); resolve(get.result && typeof get.result === "object" ? get.result : null); };
        get.onerror = () => { db.close(); resolve(null); };
      } catch (_) { db.close(); resolve(null); }
    };
  });
}

function calDay(key) {
  const c = ext.calorie;
  const entries = (c && c.days[key] && Array.isArray(c.days[key].entries)) ? c.days[key].entries : [];
  let kcal = 0;
  const slots = new Set();
  for (const e of entries) {
    if (e.kind !== "token") kcal += Number(e.kcal) || 0;
    slots.add(e.slot);
  }
  const meals = ["breakfast", "lunch", "dinner"].every(s => slots.has(s));
  return { count: entries.length, kcal, meals, slots };
}
function cbDay(key) {
  const e = ext.craftboard?.days?.[key];
  const projects = Array.isArray(e?.projects) ? e.projects : [];
  return { checkin: Boolean(e && (projects.length || e.mood || e.rest)), worked: projects.length > 0 };
}

// Is a connected-app rule met on a given day? null = data not available.
function ruleMet(rule, key) {
  if (rule.startsWith("rh.")) {
    if (!ext.calorie) return null;
    const d = ext.calorie.rdays[key] || {};
    return rule === "rh.feel" ? Array.isArray(d.checkins) && d.checkins.length > 0
      : rule === "rh.move" ? (Array.isArray(d.moves) && d.moves.length > 0) || (Array.isArray(d.ch) && d.ch.length > 0)
      : Boolean(d.sleep);
  }
  if (rule.startsWith("cal.")) {
    if (!ext.calorie) return null;
    const d = calDay(key);
    return rule === "cal.logged" ? d.count > 0 : d.meals;
  }
  if (rule.startsWith("cb.")) {
    if (!ext.craftboard) return null;
    const d = cbDay(key);
    return rule === "cb.checkin" ? d.checkin : d.worked;
  }
  return null;
}

/* ---------------- State ---------------- */
const daily = () => ({ type: "daily", days: [], times: 3 });
function defaultApps() {
  return [
    {
      id: uid(), name: "Rhythm", url: SOURCES.calorie.url, color: COLORS[1], source: "calorie",
      actions: [
        { id: uid(), text: "Log breakfast, lunch and dinner", schedule: daily(), auto: "cal.meals" },
        { id: uid(), text: "Note how I feel", schedule: daily(), auto: "rh.feel" },
      ],
    },
    {
      id: uid(), name: "Craft", url: SOURCES.craftboard.url, color: COLORS[0], source: "craftboard",
      actions: [
        { id: uid(), text: "Check in", schedule: daily(), auto: "cb.checkin" },
        { id: uid(), text: "Work on a project", schedule: { type: "weekly", days: [], times: 3 }, auto: "cb.worked" },
      ],
    },
  ];
}
function defaultState() {
  return { version: 2, since: dayKey(), apps: defaultApps(), log: {}, notes: {}, lastExport: null, backupSnooze: null };
}

// The example actions from the first version, replaced by connected ones if untouched.
const OLD_EXAMPLES = {
  craftboard: ["Open the app and check it works", "Work on one improvement"],
  calorie: ["Log today's meals", "Note one bug or idea"],
};

function normalize(s) {
  const out = Object.assign(defaultState(), s);
  out.version = 2;
  out.log = s.log && typeof s.log === "object" ? s.log : {};
  out.notes = s.notes && typeof s.notes === "object" ? s.notes : {};
  if (!s.since) {
    const keys = Object.keys(out.log).sort();
    out.since = keys[0] && keys[0] < dayKey() ? keys[0] : dayKey();
  }
  const fresh = defaultApps();
  out.apps = (Array.isArray(s.apps) ? s.apps : []).map(a => {
    const app = { id: a.id || uid(), name: String(a.name || "App"), url: a.url || "", color: a.color || COLORS[0], source: a.source, actions: [] };
    if (app.source === undefined) {
      app.source = /craft/i.test(app.name) ? "craftboard" : /calor/i.test(app.name) ? "calorie" : "";
    }
    if (!SOURCES[app.source]) app.source = "";
    // The old Craftboard and Calorie tracker apps now live inside Rhythm.
    if (app.url === "craftboard/craftboard.html") app.url = "rhythm/craft.html";
    if (app.url === "calorie-tracker/calorie-tracker.html") app.url = "rhythm/rhythm.html";
    if (!app.url && app.source) app.url = SOURCES[app.source].url;
    // The old apps' names become the names they have inside Rhythm.
    if (app.name === "Calorie tracker" && app.source === "calorie") app.name = "Rhythm";
    if (app.name === "Craftboard" && app.source === "craftboard") app.name = "Craft";
    // Rhythm has no calorie goal: the old "within calorie goal" action becomes "Note how I feel".
    const oldActions = (Array.isArray(a.actions) ? a.actions : []).map(x => x && x.auto === "cal.goal"
      ? (x.text === "Stay within my calorie goal" ? { id: uid(), text: "Note how I feel", schedule: daily(), auto: "rh.feel" } : Object.assign({}, x, { auto: "" }))
      : x);
    app.actions = oldActions.filter(Boolean).map(x => ({
      id: x.id || uid(), text: String(x.text || ""),
      schedule: Object.assign(daily(), x.schedule || {}),
      auto: x.auto && RULE_LABEL[x.auto] ? x.auto : "",
    }));
    // Swap the untouched example actions for the new connected defaults.
    const texts = app.actions.map(x => x.text);
    const ex = OLD_EXAMPLES[app.source];
    if (ex && texts.length === ex.length && texts.every((t, i) => t === ex[i])) {
      app.actions = fresh.find(f => f.source === app.source).actions;
    }
    return app;
  });
  return out;
}

function load() {
  let raw = null;
  try { raw = localStorage.getItem(STORAGE_KEY); } catch (_) { return defaultState(); }
  if (!raw) return defaultState();
  try {
    const s = JSON.parse(raw);
    if (s && Array.isArray(s.apps) && s.log && typeof s.log === "object") return normalize(s);
  } catch (_) { /* unreadable: kept below */ }
  // Saved data that can't be read is kept under its own key before the fresh start saves over it.
  try { localStorage.setItem(`${STORAGE_KEY}.unreadable-${new Date().toISOString()}`, raw); } catch (_) { /* storage full */ }
  return defaultState();
}

let state = load();
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { /* storage unavailable */ }
}
save();

/* ---------------- Progress logic ---------------- */
const logVal = (key, id) => state.log[key]?.[id];
const isDone = (key, id) => Boolean(logVal(key, id));

function setLog(key, id, val) {
  if (val) { (state.log[key] ||= {})[id] = val; }
  else if (state.log[key]) { delete state.log[key][id]; if (!Object.keys(state.log[key]).length) delete state.log[key]; }
}

function doneInWeekBefore(a, d) {
  let n = 0;
  for (let x = mondayOf(d); x < d; x = addDays(x, 1)) if (isDone(dayKey(x), a.id)) n++;
  return n;
}
function weekCount(a, d) {
  let n = 0;
  const mon = mondayOf(d);
  for (let i = 0; i < 7; i++) if (isDone(dayKey(addDays(mon, i)), a.id)) n++;
  return n;
}

// Should this action be done on day d?
function isDue(a, d) {
  const s = a.schedule, i = wdIndex(d);
  switch (s.type) {
    case "weekdays": return i < 5;
    case "weekends": return i >= 5;
    case "days": return s.days.includes(i);
    case "weekly": return doneInWeekBefore(a, d) < s.times || isDone(dayKey(d), a.id);
    default: return true;
  }
}

function appDay(app, d) {
  const key = dayKey(d);
  let due = 0, done = 0;
  for (const a of app.actions) {
    if (!isDue(a, d)) continue;
    due++;
    if (isDone(key, a.id)) done++;
  }
  return { due, done };
}
function allDay(d) {
  let due = 0, done = 0;
  for (const app of state.apps) { const p = appDay(app, d); due += p.due; done += p.done; }
  return { due, done };
}

// Days with nothing due are skipped: they neither count nor break a streak.
function currentStreak(dayFn) {
  const since = parseKey(state.since);
  let d = today0(), n = 0;
  const t = dayFn(d);
  if (t.due && t.done < t.due) d = addDays(d, -1); // today still in progress
  for (; d >= since; d = addDays(d, -1)) {
    const p = dayFn(d);
    if (!p.due) continue;
    if (p.done < p.due) break;
    n++;
  }
  return n;
}
function longestStreak(dayFn) {
  let best = 0, run = 0;
  for (let d = parseKey(state.since), end = today0(); d <= end; d = addDays(d, 1)) {
    const p = dayFn(d);
    if (!p.due) continue;
    if (p.done >= p.due) { run++; best = Math.max(best, run); }
    else if (d < end) run = 0;
  }
  return best;
}
function rangeTotals(dayFn, from, to) {
  let due = 0, done = 0;
  const since = parseKey(state.since);
  for (let d = from < since ? since : from; d <= to; d = addDays(d, 1)) { const p = dayFn(d); due += p.due; done += p.done; }
  return { due, done };
}

// Keep auto-ticks in step with the connected apps. Manual ticks are never touched.
function syncAuto() {
  let changed = false;
  const end = today0();
  let start = addDays(end, -AUTO_WINDOW_DAYS);
  const since = parseKey(state.since);
  if (start < since) start = since;
  for (const app of state.apps) for (const a of app.actions) {
    if (!a.auto) continue;
    for (let d = start; d <= end; d = addDays(d, 1)) {
      const key = dayKey(d);
      const met = ruleMet(a.auto, key);
      if (met === null) break; // app data not available: leave as is
      const cur = logVal(key, a.id);
      if (met && !cur) { setLog(key, a.id, "auto"); changed = true; }
      else if (!met && cur === "auto") { setLog(key, a.id, null); changed = true; }
    }
  }
  if (changed) save();
}

async function refreshExternal() {
  ext.calorie = await readCalorie();
  ext.craftboard = await readCraftboard();
  syncAuto();
  render();
}

function toggle(id) {
  const key = dayKey();
  const cur = logVal(key, id);
  if (cur === "auto") return; // ticked by the connected app
  setLog(key, id, cur ? null : true);
  save();
  render();
}

/* ---------------- DOM helpers ---------------- */
const $ = id => document.getElementById(id);
const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "style") node.style.cssText = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) node.append(c);
  return node;
};
const checkSvg = () => {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", "M5 12.5l4.5 4.5L19 7.5");
  p.setAttribute("stroke-linecap", "round");
  p.setAttribute("stroke-linejoin", "round");
  svg.append(p);
  return svg;
};
const fmtNum = n => Math.round(n).toLocaleString("en-GB");
const shortDate = d => d.toLocaleDateString(undefined, { day: "numeric", month: "short" });

function scheduleLabel(a) {
  const s = a.schedule;
  switch (s.type) {
    case "weekdays": return "Weekdays";
    case "weekends": return "Weekends";
    case "days": return s.days.length ? s.days.slice().sort().map(i => WEEKDAYS[i]).join(", ") : "No days picked";
    case "weekly": return `${s.times}× a week`;
    default: return "";
  }
}

/* ---------------- Render: Today ---------------- */
let view = "today";

function render() {
  const today = today0();
  $("today-label").textContent = today.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  if (view === "stats") renderStats(); else renderToday();
}

function renderToday() {
  const today = today0();
  const key = dayKey(today);
  renderBackupBanner();

  const tot = allDay(today);
  $("ring-fg").style.strokeDasharray = `${pct(tot.done, tot.due)} 100`;
  $("ring-label").textContent = `${tot.done}/${tot.due}`;
  $("ring").classList.toggle("complete", tot.due > 0 && tot.done === tot.due);
  const appsWithDue = state.apps.filter(a => appDay(a, today).due);
  const appsDone = appsWithDue.filter(a => { const p = appDay(a, today); return p.done === p.due; }).length;
  const left = tot.due - tot.done;
  $("summary-text").textContent =
    !state.apps.length ? "Add an app and its actions to get started."
    : !tot.due ? "Nothing due today. Enjoy!"
    : !left ? "All done for today. Nice work!"
    : `${appsDone} of ${appsWithDue.length} apps finished today · ${left} action${left === 1 ? "" : "s"} to go`;

  const root = $("apps");
  root.replaceChildren();
  if (!state.apps.length) root.append(el("p", { class: "empty" }, "No apps yet. Tap Edit, then + Add app."));
  for (const app of state.apps) root.append(appCard(app, today, key));

  const note = $("day-note");
  if (document.activeElement !== note) note.value = state.notes[key] || "";
}

function appCard(app, today, key) {
  const p = appDay(app, today);
  const streak = currentStreak(d => appDay(app, d));
  const card = el("article", {
    class: "card" + (p.due && p.done === p.due ? " all-done" : ""),
    style: `--app-color:${app.color || COLORS[0]}`,
  });

  const head = el("div", { class: "card-head" }, el("h2", {}, app.name));
  if (app.url) head.append(el("a", { href: app.url, "aria-label": `Open ${app.name}` }, "Open ↗"));
  head.append(el("span", { class: "streak" + (streak >= 2 ? " hot" : "") },
    streak ? `🔥 ${streak} day${streak === 1 ? "" : "s"}` : `${p.done}/${p.due}`));
  head.append(el("button", { class: "edit-btn", type: "button", onclick: () => openDialog(app) }, "Edit"));
  card.append(head);

  const live = liveChips(app.source, key);
  if (live) card.append(live);

  const dueActions = app.actions.filter(a => isDue(a, today));
  const notToday = app.actions.filter(a => !isDue(a, today));
  if (dueActions.length) {
    const list = el("ul", { class: "actions" });
    for (const a of dueActions) {
      const v = logVal(key, a.id);
      const sub = [];
      if (a.schedule.type === "weekly") sub.push(`${weekCount(a, today)}/${a.schedule.times} this week`);
      else if (a.schedule.type !== "daily") sub.push(scheduleLabel(a));
      if (a.auto) sub.push(v === "auto" ? `✓ from ${SOURCES[app.source]?.name || "app"}` : `auto: ${RULE_LABEL[a.auto].toLowerCase()}`);
      list.append(el("li", {},
        el("button", {
          class: "action" + (v === "auto" ? " is-auto" : ""), type: "button", role: "checkbox",
          "aria-checked": String(Boolean(v)), "aria-disabled": v === "auto" ? "true" : null,
          onclick: () => toggle(a.id),
        },
          el("span", { class: "check" }, checkSvg()),
          el("span", { class: "label" }, el("span", { class: "t" }, a.text), sub.length ? el("small", {}, sub.join(" · ")) : null))));
    }
    card.append(list);
  } else if (app.actions.length) {
    card.append(el("p", { class: "empty-actions" }, "Nothing due today."));
  } else {
    card.append(el("p", { class: "empty-actions" }, "No actions yet. Tap Edit to add some."));
  }
  if (notToday.length) {
    card.append(el("p", { class: "later" }, "Other days: " + notToday.map(a =>
      a.schedule.type === "weekly" ? `${a.text} (done for this week ✓)` : `${a.text} (${scheduleLabel(a)})`).join(" · ")));
  }

  const sc = SOURCES[app.source];
  if (sc && app.url) {
    const row = el("div", { class: "shortcuts" });
    for (const [label, q] of sc.shortcuts) row.append(el("a", { class: "chip-btn", href: sc.url + q }, label));
    card.append(row);
  }

  card.append(weekStrip(app, today));
  return card;
}

function liveChips(source, key) {
  if (source === "calorie" && ext.calorie) {
    const d = calDay(key), r = ext.calorie.rdays[key] || {};
    const meal = (s, l) => el("span", { class: "meal" + (d.slots.has(s) ? " on" : "") }, l);
    const feel = Array.isArray(r.checkins) ? r.checkins.flatMap(c => Array.isArray(c.emotions) ? c.emotions : []) : [];
    return el("div", { class: "live" },
      el("span", { class: "chip" + (d.count ? " ok" : "") }, d.count ? `${d.count} eaten` : "Nothing eaten logged"),
      el("span", { class: "chip meals" }, meal("breakfast", "B"), meal("lunch", "L"), meal("dinner", "D")),
      feel.length ? el("span", { class: "chip ok" }, `Feeling ${feel.slice(-2).map(w => String(w).replace(/_/g, " ")).join(", ")}`) : null,
      r.sleep && Number(r.sleep.h) ? el("span", { class: "chip" }, `Slept ${String(r.sleep.h).replace(".5", "½")}h`) : null);
  }
  if (source === "craftboard" && ext.craftboard) {
    const s = ext.craftboard, d = cbDay(key);
    const projects = Array.isArray(s.projects) ? s.projects : [];
    const active = projects.filter(p => p.status === "active").length;
    const month = key.slice(0, 7);
    const finished = projects.filter(p => p.status === "done" && String(p.endDate || "").slice(0, 7) === month).length;
    return el("div", { class: "live" },
      el("span", { class: "chip" + (d.checkin ? " ok" : "") }, d.checkin ? "Checked in ✓" : "Not checked in"),
      el("span", { class: "chip" }, `${active} in progress`),
      el("span", { class: "chip" }, `${finished} finished this month`));
  }
  if (source && SOURCES[source]) {
    return el("div", { class: "live" }, el("span", { class: "chip muted" }, `No ${SOURCES[source].name} data on this phone yet`));
  }
  return null;
}

function weekStrip(app, today) {
  const week = el("div", { class: "week", "aria-label": "Last 7 days" });
  for (let i = 6; i >= 0; i--) {
    const d = addDays(today, -i);
    const dp = appDay(app, d);
    const cls = !dp.due ? "off" : !dp.done ? "" : dp.done >= dp.due ? "full" : "partial";
    week.append(el("span", { class: "day" + (i === 0 ? " today" : ""), title: `${dayKey(d)}: ${dp.done}/${dp.due}` },
      el("span", { class: "dot " + cls }),
      d.toLocaleDateString(undefined, { weekday: "narrow" })));
  }
  return week;
}

/* ---------------- Daily note ---------------- */
let noteTimer = null;
function flushNote() { // save a note still waiting for its half-second pause
  if (!noteTimer) return;
  clearTimeout(noteTimer);
  noteTimer = null;
  const key = dayKey(), text = $("day-note").value;
  if (text.trim()) state.notes[key] = text; else delete state.notes[key];
  save();
}
$("day-note").addEventListener("input", e => {
  clearTimeout(noteTimer);
  $("note-status").textContent = "";
  noteTimer = setTimeout(() => {
    noteTimer = null;
    const key = dayKey(), text = e.target.value.trim();
    if (text) state.notes[key] = e.target.value; else delete state.notes[key];
    save();
    $("note-status").textContent = "Saved";
  }, 500);
});

/* ---------------- Backup reminder ---------------- */
function backupDue() {
  const t = today0();
  if (state.backupSnooze && dayKey(t) < state.backupSnooze) return null;
  if (state.lastExport) {
    const n = daysBetween(parseKey(state.lastExport), t);
    return n >= BACKUP_EVERY_DAYS ? `It's been ${n} days since your last backup.` : null;
  }
  const used = daysBetween(parseKey(state.since), t);
  return used >= 7 ? "You haven't made a backup yet." : null;
}
function renderBackupBanner() {
  const b = $("backup-banner");
  const msg = backupDue();
  b.hidden = !msg;
  if (!msg) return;
  b.replaceChildren(
    el("span", { class: "grow" }, `💾 ${msg} Your progress only lives on this phone.`),
    el("button", { class: "primary small", type: "button", onclick: exportBackup }, "Back up"),
    el("button", { class: "ghost small", type: "button", onclick: () => { state.backupSnooze = dayKey(addDays(today0(), 7)); save(); render(); } }, "Later"));
}

function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = el("a", { href: URL.createObjectURL(blob), download: `esmee-o-sphere-${dayKey()}.json` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  state.lastExport = dayKey();
  state.backupSnooze = null;
  save();
  render();
}

/* ---------------- Render: Stats ---------------- */
function heatmap(dayFn, weeks, label) {
  const today = today0();
  const since = parseKey(state.since);
  const start = addDays(mondayOf(today), -7 * (weeks - 1));
  const grid = el("div", { class: "heat", style: `--weeks:${weeks}`, role: "img", "aria-label": label });
  for (let w = 0; w < weeks; w++) {
    for (let i = 0; i < 7; i++) {
      const d = addDays(start, w * 7 + i);
      let lvl = "none";
      if (d <= today && d >= since) {
        const p = dayFn(d);
        if (p.due) { const r = p.done / p.due; lvl = r >= 1 ? "l4" : r >= 0.5 ? "l3" : r > 0 ? "l2" : "l1"; }
      }
      grid.append(el("span", { class: `cell ${lvl}`, style: `grid-column:${w + 1};grid-row:${i + 1}`, title: `${dayKey(d)}` }));
    }
  }
  return grid;
}
function bars(items) { // items: [{label, value(0-100), note}]
  const box = el("div", { class: "bars" });
  for (const it of items) {
    box.append(el("div", { class: "bar-col", title: it.note || `${it.value}%` },
      el("span", { class: "bar-val" }, it.value === null ? "–" : `${it.value}%`),
      el("span", { class: "bar-track" }, el("span", { class: "bar", style: `height:${it.value || 0}%` })),
      el("span", { class: "bar-label" }, it.label)));
  }
  return box;
}
const section = (title, ...kids) => el("section", { class: "stat-card" }, el("h2", {}, title), ...kids);
const statNum = (num, label) => el("div", { class: "stat" }, el("b", {}, num), el("span", {}, label));

function renderStats() {
  const root = $("view-stats");
  root.replaceChildren();
  const today = today0();
  const mon = mondayOf(today);
  if (!state.apps.length) { root.append(el("p", { class: "empty" }, "Add an app first to see stats.")); return; }

  // Weekly summary
  const thisWeek = rangeTotals(allDay, mon, today);
  const lastWeek = rangeTotals(allDay, addDays(mon, -7), addDays(mon, -1));
  let best = null;
  for (const app of state.apps) {
    const t = rangeTotals(d => appDay(app, d), mon, today);
    if (t.due && (!best || t.done / t.due > best.r)) best = { app, r: t.done / t.due };
  }
  const diff = lastWeek.due ? pct(thisWeek.done, thisWeek.due) - pct(lastWeek.done, lastWeek.due) : null;
  const summary = [
    `You've done ${thisWeek.done} of ${thisWeek.due} actions this week (${pct(thisWeek.done, thisWeek.due)}%).`,
    diff === null ? "" : diff > 0 ? ` That's ${diff} points better than last week.` : diff < 0 ? ` That's ${-diff} points below last week.` : " Same as last week.",
    best ? ` Best this week: ${best.app.name}.` : "",
  ].join("");
  root.append(section("This week", el("p", { class: "lead" }, summary),
    el("div", { class: "stat-row" },
      statNum(`${currentStreak(allDay)}`, "day streak"),
      statNum(`${longestStreak(allDay)}`, "best streak"),
      statNum(`${pct(rangeTotals(allDay, addDays(today, -29), today).done, rangeTotals(allDay, addDays(today, -29), today).due)}%`, "last 30 days"))));

  // Overall heatmap
  root.append(section("Last 18 weeks", heatmap(allDay, 18, "Completion per day, last 18 weeks"),
    el("div", { class: "legend" }, "Less", ...["l1", "l2", "l3", "l4"].map(l => el("span", { class: `cell ${l}` })), "More")));

  // Weekly completion
  const weeksItems = [];
  for (let w = 7; w >= 0; w--) {
    const from = addDays(mon, -7 * w), to = w === 0 ? today : addDays(from, 6);
    const t = rangeTotals(allDay, from, to);
    weeksItems.push({ label: w === 0 ? "Now" : shortDate(from), value: t.due ? pct(t.done, t.due) : null, note: `${t.done}/${t.due}` });
  }
  root.append(section("Completion per week", bars(weeksItems)));

  // Weekday consistency (last 8 weeks)
  const wd = WEEKDAYS.map(() => ({ due: 0, done: 0 }));
  for (let d = addDays(today, -55); d <= today; d = addDays(d, 1)) {
    if (d < parseKey(state.since)) continue;
    const p = allDay(d); wd[wdIndex(d)].due += p.due; wd[wdIndex(d)].done += p.done;
  }
  root.append(section("Best days of the week",
    bars(wd.map((t, i) => ({ label: WEEKDAYS[i], value: t.due ? pct(t.done, t.due) : null, note: `${t.done}/${t.due}` }))),
    el("p", { class: "muted small" }, "Based on the last 8 weeks.")));

  // Per app
  for (const app of state.apps) {
    const fn = d => appDay(app, d);
    const m = rangeTotals(fn, addDays(today, -29), today);
    const card = section(app.name,
      el("div", { class: "stat-row" },
        statNum(`${currentStreak(fn)}`, "day streak"),
        statNum(`${longestStreak(fn)}`, "best streak"),
        statNum(`${pct(m.done, m.due)}%`, "last 30 days")),
      heatmap(fn, 12, `${app.name}, last 12 weeks`));
    card.style.setProperty("--app-color", app.color);
    card.classList.add("app-stat");
    const extra = appExtraStats(app.source);
    if (extra) card.append(extra);
    root.append(card);
  }

  // Recent notes
  const notes = Object.keys(state.notes).sort().reverse().slice(0, 7);
  if (notes.length) {
    const list = el("ul", { class: "notes" });
    for (const k of notes) list.append(el("li", {},
      el("b", {}, parseKey(k).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })),
      el("span", {}, state.notes[k])));
    root.append(section("Recent notes", list));
  }
}

function appExtraStats(source) {
  const today = today0(), mon = mondayOf(today);
  if (source === "calorie" && ext.calorie) {
    let logged = 0, three = 0, felt = 0, moved = 0;
    for (let d = mon; d <= today; d = addDays(d, 1)) {
      const k = dayKey(d), c = calDay(k);
      if (c.count) logged++;
      if (c.meals) three++;
      if (ruleMet("rh.feel", k)) felt++;
      if (ruleMet("rh.move", k)) moved++;
    }
    const days = n => `${n} day${n === 1 ? "" : "s"}`;
    return el("p", { class: "muted small" },
      logged || felt || moved ? `This week: food logged on ${days(logged)} (all three meals on ${days(three)}), feelings noted on ${days(felt)}, moved on ${days(moved)}.`
        : "Nothing logged in Rhythm this week yet.");
  }
  if (source === "craftboard" && ext.craftboard) {
    let checkins = 0, worked = 0;
    for (let d = mon; d <= today; d = addDays(d, 1)) { const c = cbDay(dayKey(d)); if (c.checkin) checkins++; if (c.worked) worked++; }
    const projects = Array.isArray(ext.craftboard.projects) ? ext.craftboard.projects : [];
    const year = String(today.getFullYear());
    const fin = projects.filter(p => p.status === "done" && String(p.endDate || "").startsWith(year)).length;
    return el("p", { class: "muted small" },
      `This week: ${checkins} check-in${checkins === 1 ? "" : "s"}, worked on projects on ${worked} day${worked === 1 ? "" : "s"}. ${fin} project${fin === 1 ? "" : "s"} finished in ${year}.`);
  }
  return null;
}

/* ---------------- Tabs & edit mode ---------------- */
function setView(v) {
  view = v;
  $("view-today").hidden = v !== "today";
  $("view-stats").hidden = v !== "stats";
  for (const b of document.querySelectorAll(".tabs button")) b.setAttribute("aria-selected", String(b.dataset.view === v));
  $("edit-toggle").hidden = v !== "today";
  if (v !== "today") setEditing(false);
  render();
  window.scrollTo(0, 0);
}
for (const b of document.querySelectorAll(".tabs button")) b.addEventListener("click", () => setView(b.dataset.view));

function setEditing(on) {
  document.body.classList.toggle("editing", on);
  $("edit-toggle").setAttribute("aria-pressed", String(on));
  $("edit-toggle").textContent = on ? "Done" : "Edit";
}
$("edit-toggle").addEventListener("click", () => setEditing(!document.body.classList.contains("editing")));

/* ---------------- App editor ---------------- */
const dialog = $("app-dialog");
const form = $("app-form");
let editingId = null;
let pickedColor = COLORS[0];
let draft = []; // actions being edited

function renderSwatches() {
  $("swatches").replaceChildren(...COLORS.map(c => el("button", {
    type: "button", class: "swatch", style: `background:${c}`, role: "radio",
    "aria-checked": String(c === pickedColor), "aria-label": c,
    onclick: () => { pickedColor = c; renderSwatches(); },
  })));
}

function renderActionRows() {
  const source = form.source.value;
  const rules = SOURCES[source]?.rules || [];
  const box = $("action-rows");
  box.replaceChildren();
  if (!draft.length) box.append(el("p", { class: "muted small" }, "No actions yet."));
  draft.forEach((a, idx) => {
    if (a.auto && !rules.some(r => r[0] === a.auto)) a.auto = "";
    const s = a.schedule;
    const row = el("div", { class: "action-row" });
    row.append(el("div", { class: "row-top" },
      el("input", { type: "text", value: a.text, placeholder: "e.g. Check in", "aria-label": "Action", maxlength: "80",
        oninput: e => { a.text = e.target.value; } }),
      el("button", { type: "button", class: "icon-x", "aria-label": "Remove action",
        onclick: () => { draft.splice(idx, 1); renderActionRows(); } }, "✕")));

    const sel = el("select", { "aria-label": "When", onchange: e => { s.type = e.target.value; renderActionRows(); } });
    for (const [v, l] of [["daily", "Every day"], ["weekdays", "Weekdays"], ["weekends", "Weekends"], ["days", "Specific days"], ["weekly", "Times per week"]]) {
      sel.append(el("option", { value: v, selected: s.type === v }, l));
    }
    const opts = el("div", { class: "row-opts" }, sel);
    if (s.type === "weekly") {
      opts.append(el("input", { type: "number", min: "1", max: "7", value: String(s.times), class: "times", "aria-label": "Times per week",
        oninput: e => { s.times = Math.min(7, Math.max(1, parseInt(e.target.value, 10) || 1)); } }), el("span", { class: "muted small" }, "× a week"));
    }
    if (rules.length) {
      const asel = el("select", { "aria-label": "Tick automatically", onchange: e => { a.auto = e.target.value; } },
        el("option", { value: "" }, "Tick by hand"));
      for (const [v, l] of rules) asel.append(el("option", { value: v, selected: a.auto === v }, `Auto: ${l.toLowerCase()}`));
      opts.append(asel);
    }
    row.append(opts);
    if (s.type === "days") {
      row.append(el("div", { class: "day-chips" }, ...WEEKDAYS.map((w, i) => el("button", {
        type: "button", class: "day-chip", "aria-pressed": String(s.days.includes(i)),
        onclick: () => { s.days = s.days.includes(i) ? s.days.filter(x => x !== i) : [...s.days, i]; renderActionRows(); },
      }, w.slice(0, 2)))));
    }
    box.append(row);
  });
}

function openDialog(app) {
  editingId = app ? app.id : null;
  $("dialog-title").textContent = app ? "Edit app" : "New app";
  form.name.value = app ? app.name : "";
  form.url.value = app ? app.url || "" : "";
  form.source.value = app ? app.source || "" : "";
  draft = app ? app.actions.map(a => ({ ...a, schedule: { ...a.schedule, days: [...a.schedule.days] } })) : [];
  pickedColor = app ? app.color || COLORS[0] : COLORS[state.apps.length % COLORS.length];
  $("delete-app").style.visibility = app ? "visible" : "hidden";
  renderSwatches();
  renderActionRows();
  dialog.showModal();
}

form.source.addEventListener("change", () => {
  const src = SOURCES[form.source.value];
  if (src && !form.url.value.trim()) form.url.value = src.url;
  if (src && !form.name.value.trim()) form.name.value = src.name;
  renderActionRows();
});
$("add-action").addEventListener("click", () => {
  draft.push({ id: uid(), text: "", schedule: daily(), auto: "" });
  renderActionRows();
  const inputs = $("action-rows").querySelectorAll(".row-top input");
  inputs[inputs.length - 1]?.focus();
});

form.addEventListener("submit", e => {
  e.preventDefault();
  const name = form.name.value.trim();
  if (!name) return;
  const actions = draft.filter(a => a.text.trim()).map(a => ({ ...a, text: a.text.trim() }));
  const data = { name, url: form.url.value.trim(), color: pickedColor, source: form.source.value, actions };
  const existing = state.apps.find(a => a.id === editingId);
  if (existing) Object.assign(existing, data);
  else state.apps.push({ id: uid(), ...data });
  syncAuto();
  save();
  dialog.close();
  render();
});
$("cancel-dialog").addEventListener("click", () => dialog.close());
$("delete-app").addEventListener("click", () => {
  const app = state.apps.find(a => a.id === editingId);
  if (!app || !confirm(`Delete "${app.name}" and its actions?`)) return;
  state.apps = state.apps.filter(a => a.id !== editingId);
  save();
  dialog.close();
  render();
});
$("add-app").addEventListener("click", () => openDialog(null));

/* ---------------- Backup import/export ---------------- */
$("export").addEventListener("click", exportBackup);
$("import").addEventListener("change", async e => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const s = JSON.parse(await file.text());
    if (!Array.isArray(s.apps) || typeof s.log !== "object") throw new Error("bad file");
    if (!confirm("Replace your current apps, history and notes with this backup?")) return;
    state = normalize(s);
    save();
    syncAuto();
    render();
  } catch (_) {
    alert("That file doesn't look like an Esmee-o-sphere backup.");
  }
});

/* ---------------- Start ---------------- */
let shownDay = dayKey();
let hiddenAt = 0;
function onReturn() {
  if (document.hidden) { hiddenAt = Date.now(); flushNote(); return; }
  shownDay = dayKey();
  refreshExternal(); // picks up anything logged in the other apps
  if (hiddenAt && Date.now() - hiddenAt > 60_000) checkForUpdate();
}
document.addEventListener("visibilitychange", onReturn);
window.addEventListener("pageshow", e => { if (e.persisted) onReturn(); });
setInterval(() => { if (dayKey() !== shownDay) { shownDay = dayKey(); render(); } }, 60_000);

render();
refreshExternal();

/* ---------------- Updates ----------------
   An installed app stays open in the background on Android, so coming back to
   it would keep showing the old version. On coming back after a minute or more,
   compare the tracker's own files with the ones it started with and reload when
   they changed. Everything is in localStorage, so nothing is lost (a note still
   waiting to be saved is saved first), and an open app editor is never reloaded. */
const OWN_FILES = ["index.html", "app.js", "style.css"];
const fingerprint = () =>
  Promise.all(OWN_FILES.map(f => fetch(f, { cache: "no-cache" }).then(r => (r.ok ? r.text() : Promise.reject()))))
    .then(texts => texts.join("\u0000"));
let startPrint = fingerprint().catch(() => null);
function reloadNow() {
  if (dialog.open) return;
  flushNote();
  location.reload();
}
async function checkForUpdate() {
  if (!navigator.onLine) return;
  navigator.serviceWorker?.getRegistration().then(r => r && r.update()).catch(() => {});
  const [before, now] = await Promise.all([startPrint, fingerprint().catch(() => null)]);
  if (!before) { startPrint = Promise.resolve(now); return; }
  if (now && now !== before) reloadNow();
}

if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  // A new service worker takes over at once; reload so the page is fetched through it.
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController) reloadNow(); });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
}
