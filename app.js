// Esmee-o-sphere: overview of my apps and their daily actions.
// All data lives in this browser's localStorage.

const STORAGE_KEY = "esmee-o-sphere:v1";
const COLORS = ["#d9603b", "#3f8f6b", "#4a74c9", "#b5539b", "#d6a531", "#6b5bd1"];

const uid = () => Math.random().toString(36).slice(2, 10);

const dayKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

function defaultState() {
  return {
    apps: [
      {
        id: uid(), name: "Craftboard", url: "craftboard/craftboard.html", color: COLORS[0],
        actions: [
          { id: uid(), text: "Open the app and check it works" },
          { id: uid(), text: "Work on one improvement" },
        ],
      },
      {
        id: uid(), name: "Calorie tracker", url: "", color: COLORS[1],
        actions: [
          { id: uid(), text: "Log today's meals" },
          { id: uid(), text: "Note one bug or idea" },
        ],
      },
    ],
    log: {}, // { "YYYY-MM-DD": { actionId: true } }
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.apps) && s.log && typeof s.log === "object") {
        // Link Craftboard to its copy on this site if no link was set yet.
        for (const a of s.apps) {
          if (!a.url && a.name.trim().toLowerCase() === "craftboard") a.url = "craftboard/craftboard.html";
        }
        return s;
      }
    }
  } catch (_) { /* fall through */ }
  return defaultState();
}

let state = load();
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { /* storage unavailable */ }
}

const isDone = (key, actionId) => Boolean(state.log[key] && state.log[key][actionId]);

function toggle(actionId) {
  const key = dayKey();
  state.log[key] = state.log[key] || {};
  if (state.log[key][actionId]) delete state.log[key][actionId];
  else state.log[key][actionId] = true;
  if (!Object.keys(state.log[key]).length) delete state.log[key];
  save();
  render();
}

// How many of an app's (current) actions were done on a given day.
function appProgress(app, key) {
  const done = app.actions.filter(a => isDone(key, a.id)).length;
  return { done, total: app.actions.length };
}

// Consecutive fully-completed days, counting back from today
// (or from yesterday if today isn't finished yet).
function streak(app) {
  if (!app.actions.length) return 0;
  const full = d => { const p = appProgress(app, dayKey(d)); return p.done === p.total; };
  let d = new Date();
  if (!full(d)) d = addDays(d, -1);
  let n = 0;
  while (full(d) && n < 3650) { n++; d = addDays(d, -1); }
  return n;
}

const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "style") node.style.cssText = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of children) node.append(c);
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

function render() {
  const today = new Date();
  const key = dayKey(today);

  document.getElementById("today-label").textContent =
    today.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

  // Summary ring
  let done = 0, total = 0;
  for (const app of state.apps) {
    const p = appProgress(app, key);
    done += p.done; total += p.total;
  }
  const pct = total ? (done / total) * 100 : 0;
  document.getElementById("ring-fg").style.strokeDasharray = `${pct} 100`;
  document.getElementById("ring-label").textContent = `${done}/${total}`;
  document.getElementById("ring").classList.toggle("complete", total > 0 && done === total);
  const appsDone = state.apps.filter(a => { const p = appProgress(a, key); return p.total && p.done === p.total; }).length;
  document.getElementById("summary-text").textContent =
    total === 0 ? "Add an app and its daily actions to get started."
    : done === total ? "All done for today. Nice work!"
    : `${appsDone} of ${state.apps.length} apps finished today · ${total - done} action${total - done === 1 ? "" : "s"} to go`;

  // Cards
  const root = document.getElementById("apps");
  root.replaceChildren();
  if (!state.apps.length) {
    root.append(el("p", { class: "empty" }, "No apps yet. Tap Edit, then + Add app."));
    return;
  }

  for (const app of state.apps) {
    const p = appProgress(app, key);
    const s = streak(app);
    const card = el("article", {
      class: "card" + (p.total && p.done === p.total ? " all-done" : ""),
      style: `--app-color:${app.color || COLORS[0]}`,
    });

    const head = el("div", { class: "card-head" }, el("h2", {}, app.name));
    if (app.url) head.append(el("a", { href: app.url, target: "_blank", rel: "noopener", "aria-label": `Open ${app.name}` }, "Open ↗"));
    head.append(el("span", { class: "streak" + (s >= 2 ? " hot" : "") }, s ? `🔥 ${s} day${s === 1 ? "" : "s"}` : `${p.done}/${p.total}`));
    head.append(el("button", { class: "edit-btn", onclick: () => openDialog(app) }, "Edit"));
    card.append(head);

    if (app.actions.length) {
      const list = el("ul", { class: "actions" });
      for (const a of app.actions) {
        const checked = isDone(key, a.id);
        list.append(el("li", {},
          el("button", { class: "action", role: "checkbox", "aria-checked": String(checked), onclick: () => toggle(a.id) },
            el("span", { class: "check" }, checkSvg()),
            el("span", { class: "label" }, a.text))));
      }
      card.append(list);
    } else {
      card.append(el("p", { class: "empty-actions" }, "No daily actions yet. Tap Edit to add some."));
    }

    // Last 7 days
    const week = el("div", { class: "week", "aria-label": "Last 7 days" });
    for (let i = 6; i >= 0; i--) {
      const d = addDays(today, -i);
      const dp = appProgress(app, dayKey(d));
      const cls = !dp.total || !dp.done ? "" : dp.done === dp.total ? "full" : "partial";
      week.append(el("span", { class: "day" + (i === 0 ? " today" : ""), title: `${dayKey(d)}: ${dp.done}/${dp.total}` },
        el("span", { class: "dot " + cls }),
        d.toLocaleDateString(undefined, { weekday: "narrow" })));
    }
    card.append(week);
    root.append(card);
  }
}

// ---- Edit mode & dialog ----
const dialog = document.getElementById("app-dialog");
const form = document.getElementById("app-form");
let editingId = null;
let pickedColor = COLORS[0];

function renderSwatches() {
  const box = document.getElementById("swatches");
  box.replaceChildren(...COLORS.map(c => el("button", {
    type: "button", class: "swatch", style: `background:${c}`, role: "radio",
    "aria-checked": String(c === pickedColor), "aria-label": c,
    onclick: () => { pickedColor = c; renderSwatches(); },
  })));
}

function openDialog(app) {
  editingId = app ? app.id : null;
  document.getElementById("dialog-title").textContent = app ? "Edit app" : "New app";
  form.name.value = app ? app.name : "";
  form.url.value = app ? app.url || "" : "";
  form.actions.value = app ? app.actions.map(a => a.text).join("\n") : "";
  pickedColor = app ? app.color || COLORS[0] : COLORS[state.apps.length % COLORS.length];
  document.getElementById("delete-app").style.visibility = app ? "visible" : "hidden";
  renderSwatches();
  dialog.showModal();
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const name = form.name.value.trim();
  if (!name) return;
  const lines = form.actions.value.split("\n").map(t => t.trim()).filter(Boolean);
  const existing = state.apps.find(a => a.id === editingId);
  // Keep action ids (and thus history) for lines whose text didn't change.
  const oldByText = new Map((existing ? existing.actions : []).map(a => [a.text, a.id]));
  const actions = lines.map(text => ({ id: oldByText.get(text) || uid(), text }));
  const data = { name, url: form.url.value.trim(), color: pickedColor, actions };
  if (existing) Object.assign(existing, data);
  else state.apps.push({ id: uid(), ...data });
  save();
  dialog.close();
  render();
});

document.getElementById("cancel-dialog").addEventListener("click", () => dialog.close());
document.getElementById("delete-app").addEventListener("click", () => {
  const app = state.apps.find(a => a.id === editingId);
  if (!app) return;
  if (!confirm(`Delete "${app.name}" and its actions?`)) return;
  state.apps = state.apps.filter(a => a.id !== editingId);
  save();
  dialog.close();
  render();
});

const editToggle = document.getElementById("edit-toggle");
editToggle.addEventListener("click", () => {
  const on = !document.body.classList.contains("editing");
  document.body.classList.toggle("editing", on);
  editToggle.setAttribute("aria-pressed", String(on));
  editToggle.textContent = on ? "Done" : "Edit";
});
document.getElementById("add-app").addEventListener("click", () => openDialog(null));

// ---- Backup ----
document.getElementById("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = el("a", { href: URL.createObjectURL(blob), download: `esmee-o-sphere-${dayKey()}.json` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
document.getElementById("import").addEventListener("change", async e => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const s = JSON.parse(await file.text());
    if (!Array.isArray(s.apps) || typeof s.log !== "object") throw new Error("bad file");
    if (!confirm("Replace your current apps and history with this backup?")) return;
    state = s; save(); render();
  } catch (_) {
    alert("That file doesn't look like an Esmee-o-sphere backup.");
  }
});

// Re-render when the day rolls over or the app comes back to the foreground.
let shownDay = dayKey();
const refreshIfNewDay = () => { if (dayKey() !== shownDay) { shownDay = dayKey(); render(); } };
document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshIfNewDay(); });
setInterval(refreshIfNewDay, 60_000);

render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
