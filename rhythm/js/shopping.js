'use strict';
/* ---------- Shopping: amounts, supermarket sections, and printing the week on A4 ----------
   The week's meal prep is turned into one list: every item with how much you need for the planned days,
   sorted into the sections of the supermarket. It prints as four A4 pages: the week on the fridge,
   the recipes, the list by supermarket section (with room to write), and the list per meal. */

// Supermarket sections, in walking order. [id, emoji, name, empty lines to write on when printed, test]
const SHOP_SECS = [
  ['veg', '🥦', 'Fruit & veg', 5], ['bread', '🍞', 'Bread & bakery', 5], ['meat', '🥩', 'Meat, fish & veggie', 5],
  ['chill', '🧀', 'Cheese, cold cuts & dips', 5], ['dairy', '🥛', 'Dairy & eggs', 5], ['pasta', '🍝', 'Pasta, rice & world food', 5],
  ['tins', '🥫', 'Tins, jars & sauces', 5], ['spice', '🧂', 'Herbs, spices & baking', 5], ['bfast', '🥣', 'Breakfast & spreads', 5],
  ['snack', '🍫', 'Snacks & sweets', 5], ['frozen', '🧊', 'Frozen', 5], ['drinks', '🥤', 'Drinks', 5],
  ['pets', '🐾', 'Pets', 8], ['wash', '🧺', 'Washing & cleaning', 8], ['care', '🧴', 'Personal care', 8], ['house', '🧻', 'Household & baby', 8],
  ['other', '🛒', 'Other', 5],
];
const SHOP_SEC = Object.fromEntries(SHOP_SECS.map(s => [s[0], s]));
// Which section a shopping name belongs in. Tested in this order, so "peanut butter" is a spread and not dairy.
const SHOP_RULES = [
  ['pets', /\b(cat|cats|dog|dogs|pet|kitten|puppy|litter|hamster|rabbit|bird ?seed|fish food)\b|katten|honden|kattenbak|dieren/],
  ['wash', /detergent|softener|dish ?tabs|dishwasher|washing[- ]up|cleaner|cleaning|bleach|sponge|scourer|laundry|wasmiddel|wasverzachter|vaatwas|afwasmiddel|allesreiniger|schoonmaak/],
  ['care', /shampoo|conditioner|toothpaste|toothbrush|floss|deodorant|\bsoap\b|shower gel|body wash|razor|plasters?|tampons?|sanitary|\bpads\b|sunscreen|suncream|lotion|moisturi|make-?up|cotton|tandpasta|tandenborstel|douchegel|zeep|pleisters/],
  ['house', /toilet (paper|roll)|kitchen roll|bin bags?|aluminium foil|\bfoil\b|cling film|baking paper|freezer bags|sandwich bags|nappies|diapers|baby wipes|\bwipes\b|batter(y|ies)|candles?|tissues|light ?bulb|wc-papier|keukenrol|vuilniszak|luiers|bakpapier|vershoudfolie/],
  ['frozen', /^frozen|\bfrozen\b|ice cream|ijs\b|oven fries|rösti|diepvries/],
  ['drinks', /juice|\bsoda\b|\bcola\b|lemonade|coffee|\btea\b|wine|beer|sparkling water|mineral water|high-protein drink|squash|sap\b|almond milk|oat milk|soy milk/],
  ['tins', /\bsauce\b|marinade|\bpaste\b|coconut milk|\bpesto\b/],
  ['spice', /spice|seasoning|\bherbs\b|cinnamon|cumin|paprika powder|turmeric|ras el hanout|nutmeg|\bsalt\b|baking powder|flour|\bsugar\b(?! snap)|cocoa|stock cube|gravy|soup mix|vanilla (extract|sugar|pod)|\boil\b|olive oil|syrup|protein powder|chocolate chips|dried raspberries|\bchili\b|ground ginger|sesame seeds|yeast/],
  ['snack', /chocolate|tony|snickers|kitkat|biscoff|lotus biscuit|stroopwafel|sweets|liquorice|\bdrop\b|crisps|pretzels|salted sticks|zoute stengels|pistachio|almonds|walnuts|peanuts|\bnuts\b|pumpkin seeds|sunflower seeds|japanese mix|japanse mix|tuc\b|popcorn|jerky|seaweed|rice crackers|tortilla chips|cookies|biscuits?|prawn crackers|kroepoek|dates/],
  ['bfast', /\boats\b|muesli|granola|cereal|peanut butter|\bjam\b|hagelslag|honey|speculoos spread|chia|linseed|puffed rice|appelstroop|ontbijtkoek|krentenbol/],
  ['dairy', /cottage cheese|cream cheese|ricotta|\bmilk\b|yoghurt|yogurt|skyr|quark|kwark|cooking cream|sour cream|\bcream\b|butter|halvarine|\beggs?\b|egg whites|pudding|rijstepap|tzatziki|custard|vla\b|boiled eggs/],
  ['chill', /cheese|mozzarella|feta|parmesan|babybel|\bham\b|turkey breast|kipfilet|chicken breast slices|bacon|ontbijtspek|salami|smoked salmon|tuna salad|tonijnsalade|hummus|falafel|chilled|olives/],
  ['tins', /\btins?\b|\bcans?\b|canned|\(can\)|small cans|\bjar\b|stock|tomato paste|chopped tomatoes|passata|mayo|mayonnaise|mustard|ketchup|remoulade|\bsauce\b|gherkins|pickles|augurk|sun-dried|beans 1|black beans|kidney beans|chickpeas|sweetcorn|worcestershire|coconut milk|korma|curry paste|nasi goreng|chipotle|\bsalsa\b|satésaus|marinade|tuna in water/],
  ['pasta', /pasta|spaghetti|penne|macaroni|spirals|noodles|\brice\b(?! cakes| crackers| pudding)|rice pouches|couscous|quinoa|lentils|polenta|gnocchi|rice paper|tortilla cups|soy sauce|teriyaki|hoisin|sriracha|sweet chilli/],
  ['bread', /bread|bagels?|pitas?|wraps?|tortilla|crackers|wasa|knäck|rice cakes|rijstwafels|roggebrood|breadcrumbs|panko|\brye\b/],
  ['meat', /chicken|beef|mince|steak|biefstuk|pork|lamb|salmon|fish|tuna|prawns?|shrimp|sausages?|shawarma|tofu|tempeh|vegetarian|vega/],
  ['veg', /apples?|bananas?|pears?|kiwis?|mandarins?|berr(y|ies)|grapes?|lemons?|limes?|mango|avocados?|pomegranate|melon|oranges?|tomato|cucumber|peppers?|carrots?|courgettes?|onions?|garlic|ginger|broccoli|cauliflower|spinach|lettuce|rocket|cress|salad|cabbage|beans|sugar snaps?|potato|pumpkin|corn cobs?|leek|mushrooms?|dill|coriander|parsley|basil|mint|spring onions?|edamame|vegetables|celery|radish|fruit/],
];
function shopSec(name) {
  const t = String(name || '').toLowerCase();
  for (const [id, re] of SHOP_RULES) if (re.test(t)) return id;
  return 'other';
}

/* ---- Amounts ---- */
const SHOP_FRAC = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 };
const shopNum = s => { s = String(s).trim(); if (SHOP_FRAC[s] != null) return SHOP_FRAC[s]; const m = s.match(/^(\d+)\s*([½¼¾])$/); if (m) return +m[1] + SHOP_FRAC[m[2]]; return parseFloat(s.replace(',', '.')); };
// One word for a unit, so "2 tins" and "1 can" add up.
function shopUnit(u) {
  u = String(u || '').toLowerCase().trim();
  if (!u) return '';
  if (u === 'kg') return 'kg'; if (u === 'g' || u === 'gr' || u === 'gram') return 'g';
  if (u === 'l' || u === 'litre' || u === 'liter') return 'l'; if (u === 'ml') return 'ml';
  if (/^small (tin|can)s?$/.test(u)) return 'small tin'; if (/^(tin|can)s?$/.test(u)) return 'tin';
  if (/^tbsps?$/.test(u)) return 'tbsp'; if (/^tsps?$/.test(u)) return 'tsp';
  if (/^slices?$/.test(u)) return 'slice'; if (/^blocks?$/.test(u)) return 'block'; if (/^sachets?$/.test(u)) return 'sachet';
  if (/^(pieces?|pcs)$/.test(u)) return ''; if (/^jars?$/.test(u)) return 'jar'; if (/^tubs?$/.test(u)) return 'tub'; if (/^cups?$/.test(u)) return 'cup';
  return '';
}
const SHOP_UNIT_RE = '(kg|g|gr|ml|l|small tins?|small cans?|tins?|cans?|tbsps?|tsps?|slices?|blocks?|sachets?|pieces?|jars?|tubs?)';
const SHOP_Q = '(\\d+(?:[.,]\\d+)?\\s*[½¼¾]?|[½¼¾⅓⅔])';
// Grams and millilitres add up as grams and ml; a kilo or a litre becomes 1000.
const shopBase = (q, u) => u === 'kg' ? [q * 1000, 'g'] : u === 'l' ? [q * 1000, 'ml'] : [q, u];
// A shopping line with its amount inside ("Lean beef mince 600 g", "Eggs (12)", "Salmon fillets 4 × 100 g") → name + amount.
function shopSplit(s) {
  let t = String(s || '').trim(), q = null, u = '';
  const pack = t.match(new RegExp(`\\s(\\d+)\\s*[×x]\\s*(\\d+\\s*(?:g|ml))\\s*$`, 'i'));
  if (pack) return { name: t.slice(0, pack.index).trim(), q: +pack[1], u: '× ' + pack[2].replace(/\s+/g, ' ') };
  const lead = t.match(/^(\d+)\s*[×x]\s+(.+)$/); // "2× Egg" from your own meals
  if (lead) return { name: lead[2], q: +lead[1], u: '' };
  // In brackets: "(12)", "(1 can)", "(200 g tub)", "(jar, 400 g)", "(kipworstjes, 8)", "(4, about 1 kg)".
  const par = t.match(/\(([^)]*)\)/);
  if (par) { const inner = par[1], m = inner.match(new RegExp(`(?:^|,\\s*|\\s)${SHOP_Q}\\s*${SHOP_UNIT_RE}?\\b(?!\\s*%)`, 'i'));
    if (m && !/^\d+\+/.test(inner)) { q = shopNum(m[1]); u = shopUnit(m[2]); if (/^about/.test(inner.slice(m.index).trim())) { q = null; }
      if (q != null) { const rest = inner.replace(m[0], '').replace(/^[,\s]+|[,\s]+$/g, '').replace(/^about.*$/, ''); t = (t.slice(0, par.index) + (rest && !/^(tub|jar|carton|sachet)$/.test(rest) ? `(${rest})` : '') + t.slice(par.index + par[0].length)).replace(/\s+/g, ' ').trim(); } }
    else if (/^(small tin|small can|jar|small jar)$/i.test(inner.trim())) { q = 1; u = shopUnit(inner.replace(/^small jar$/i, 'jar')); t = t.slice(0, par.index).trim(); }
  }
  if (q == null) { const end = t.match(new RegExp(`\\s${SHOP_Q}\\s*${SHOP_UNIT_RE}?$`, 'i'));
    if (end && !/\d\+$/.test(t)) { q = shopNum(end[1]); u = shopUnit(end[2]); t = t.slice(0, end.index).trim(); } }
  if (q != null && !isFinite(q)) q = null;
  return { name: t.replace(/\s*,\s*$/, ''), q, u: q == null ? '' : u };
}
// How much of one shopping name a meal part uses: "2 slices wholegrain bread (70 g)" → 2 slices; "30 g lean ham" → 30 g.
const shopWords = s => String(s).toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[^a-zà-ÿ0-9+]+/).filter(w => w.length > 2 && !/^(and|with|the|light|low|fat|high|protein|small|mini|fresh|sliced|grated|cooked|chopped|wholegrain)$/.test(w)).map(w => w.replace(/(es|s)$/, ''));
function shopPartAmt(text, name, nNames) {
  const segs = String(text).split(/\s\+\s|\s&\s|\swith\s|,\s(?=\d)|\son top\b/i).map(s => s.trim()).filter(Boolean);
  let seg = segs[0];
  if (nNames > 1 || segs.length > 1) { const nw = shopWords(name); let best = -1;
    for (const s of segs) { const sw = shopWords(s), sc = nw.filter(w => sw.some(x => x.startsWith(w) || w.startsWith(x))).length; if (sc > best) { best = sc; seg = s; } }
    if (best <= 0 && nNames > 1) return null; }
  const m = seg.match(new RegExp(`^${SHOP_Q}\\s*${SHOP_UNIT_RE}?\\b`, 'i'));
  if (m) { const u = shopUnit(m[2]); return { q: shopNum(m[1]), u: /^(small tin|tin)$/.test(u) ? u : u }; }
  const g = seg.match(new RegExp(`\\(${SHOP_Q}\\s*(g|ml)\\)`, 'i')) || seg.match(new RegExp(`\\b${SHOP_Q}\\s*(g|ml)\\b`, 'i'));
  if (g) return { q: shopNum(g[1]), u: shopUnit(g[2]) };
  if (/^(a|an|one)\s/i.test(seg) && !/pinch|splash|dash|handful|bit|few|little|layer/i.test(seg)) return { q: 1, u: '' };
  return null;
}
// "8", "480 g", "1.2 kg", "3 tins", "2 × 100 g": a total, readable.
function shopAmtText(q, u) {
  if (u === 'g' && q >= 1000) return `${fmtQ(q / 1000)} kg`; if (u === 'ml' && q >= 1000) return `${fmtQ(q / 1000)} l`;
  if (u === 'g' || u === 'ml') return `${q >= 100 ? Math.round(q / 5) * 5 : Math.round(q)} ${u}`;
  if (u.startsWith('×')) return `${Math.ceil(q)} ${u}`;
  const n = u === 'tbsp' || u === 'tsp' ? Math.round(q * 2) / 2 : Math.ceil(q - 1e-9);
  return u ? `${fmtQ(n)} ${u}${n > 1 && !/^(g|ml|tbsp|tsp)$/.test(u) ? 's' : ''}` : fmtQ(n);
}
const fmtQ = n => String(Math.round(n * 10) / 10).replace(/\.5$/, '½').replace(/^0½$/, '½');
const shopKey = name => String(name).toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-zà-ÿ0-9+% ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/(es|s)$/, '');

/* ---- The week's shopping, worked out ---- */
// For these days: every item, how much, for which meals; and per meal the same, for the "per meal" page.
function shopWeek(keys) {
  const D = sb(), items = new Map(), meals = new Map(), recipes = new Map();
  const add = (name, q, u, meal, n = 1) => {
    const k = shopKey(name); if (!k) return;
    const o = items.get(k) || { name, sec: shopSec(name), amts: new Map(), none: 0, meals: new Set(), names: new Set() }; o.names.add(meal.b.n);
    if (q != null) { const [bq, bu] = shopBase(q * n, u); o.amts.set(bu, (o.amts.get(bu) || 0) + bq); } else o.none += n;
    o.meals.add(meal.key); items.set(k, o);
    const mi = meal.items.get(k) || { name, amts: new Map(), none: 0 }; if (q != null) { const [bq, bu] = shopBase(q * n, u); mi.amts.set(bu, (mi.amts.get(bu) || 0) + bq); } else mi.none += n; meal.items.set(k, mi);
  };
  for (const kind of SB_KIND_IDS) for (const k of keys) {
    const b = sbOf(kind, k); if (!b) continue;
    const fromF = kind === 'dinner' && D.fromFrz[k], mk = kind + ':' + b.id + ':' + JSON.stringify(b.parts.map(x => x.t));
    const meal = meals.get(mk) || { key: mk, kind, b, days: [], frz: [], items: new Map() }; meal.days.push(k); if (fromF) meal.frz.push(k); meals.set(mk, meal);
    if (fromF) continue;
    if (kind === 'dinner') { const times = D.batch[k] === 2 && b.frz ? 2 : 1; for (const s of b.shop || []) { const x = shopSplit(s); add(x.name, x.q, x.u, meal, times); } continue; }
    for (const x of b.parts) {
      if (x.r && SB_R[x.r]) { if (!recipes.has(x.r)) recipes.set(x.r, meal); continue; }
      const buy = x.buy || []; for (const nm of buy) { const a = shopPartAmt(x.t, nm, buy.length); add(nm, a ? a.q : null, a ? a.u : '', meal); }
    }
  }
  // Homemade parts (bars, muffins…): one batch each, with its own ingredients.
  for (const [r, meal] of recipes) for (const s of SB_R[r].ing) { const x = shopSplit(s); add(x.name, x.q, x.u, meal); }
  const amt = o => { const a = [...o.amts.entries()].map(([u, q]) => shopAmtText(q, u)); return a.join(' + '); };
  const list = [...items.values()].map(o => ({ name: o.name, sec: o.sec, amt: amt(o), n: o.meals.size, for: [...o.names].join(', ') }))
    .sort((a, b) => SHOP_SECS.findIndex(s => s[0] === a.sec) - SHOP_SECS.findIndex(s => s[0] === b.sec) || a.name.localeCompare(b.name));
  const perMeal = [...meals.values()].sort((a, b) => SB_KIND_IDS.indexOf(a.kind) - SB_KIND_IDS.indexOf(b.kind) || a.days[0].localeCompare(b.days[0]))
    .map(m => ({ ...m, items: [...m.items.values()].map(o => ({ name: o.name, amt: amt(o), sec: shopSec(o.name) })).sort((a, b) => SHOP_SECS.findIndex(s => s[0] === a.sec) - SHOP_SECS.findIndex(s => s[0] === b.sec) || a.name.localeCompare(b.name)) }));
  return { list, perMeal, recipes: [...recipes.keys()] };
}

/* ---- The shopping list in the app ---- */
// A list item as name + amount. Older items kept the amount in the text ("4× Eggs", "🍽️ Rice 300 g (×2)").
function shopView(m) {
  if (m.a != null) return { name: m.t, amt: m.a, f: m.f || '' };
  let t = String(m.t).replace(/^🍽️\s*/, ''), times = 1; const x2 = t.match(/\s*\(×(\d+)\)$/); if (x2) { times = +x2[1]; t = t.slice(0, x2.index); }
  const x = shopSplit(t); if (x.q == null || !x.name) return { name: t, amt: '', f: '' };
  const [q, u] = shopBase(x.q * times, x.u); return { name: x.name, amt: shopAmtText(q, u), f: '' };
}
// Put the week's meal prep on the list: new items are added, items already there get this week's amount.
function shopAddWeek(keys) {
  const sh = (state.shop = state.shop || { manual: [], done: [] }), W = shopWeek(keys); let n = 0, u = 0;
  for (const it of W.list) {
    const k = shopKey(it.name), m = sh.manual.find(x => shopKey(shopView(x).name) === k), f = it.for.slice(0, 100);
    if (m) { if (m.t !== it.name || m.a !== it.amt) { Object.assign(m, { t: it.name.slice(0, 60), a: it.amt.slice(0, 30), f }); sh.done = sh.done.filter(d => d !== 'm:' + m.id); u++; } }
    else { sh.manual.push({ id: uid(), t: it.name.slice(0, 60), a: it.amt.slice(0, 30), f }); n++; }
  }
  save(); return [n, u];
}
// Everything on the list, in supermarket sections.
function shopGroups(items) {
  const g = new Map(SHOP_SECS.map(x => [x[0], []]));
  for (const i of items) g.get(SHOP_SEC[i.sec] ? i.sec : shopSec(i.name)).push(i);
  return SHOP_SECS.map(x => [x, g.get(x[0]).sort((a, b) => a.name.localeCompare(b.name))]).filter(([, l]) => l.length);
}
function shopItems() {
  const S = state.shop || { manual: [], done: [] };
  return [...shopAuto().map(a => ({ id: 'a:' + a.name.toLowerCase(), name: a.name, amt: a.n > 1 ? `${a.n}×` : '', sub: [...a.for].filter(f => f.toLowerCase() !== a.name.toLowerCase()).join(', ') })),
    ...(S.manual || []).map(m => { const v = shopView(m); return { id: 'm:' + m.id, name: v.name, amt: v.amt, sub: v.f, manual: m.id }; })];
}
function shopShareText() {
  const done = new Set((state.shop || {}).done || []), left = shopItems().filter(i => !done.has(i.id));
  return `🛒 Shopping list\n${shopGroups(left).map(([s, l]) => `\n${s[1]} ${s[2]}\n${l.map(i => `• ${i.name}${i.amt ? ` – ${i.amt}` : ''}`).join('\n')}`).join('\n')}`;
}

/* ---- Printing the week on A4 ---- */
const P_DAY = k => dfmt(parseKey(k), { weekday: 'short' });
const pDays = ks => ks.length > 2 && ks.every((k, i) => !i || kDiff(ks[i - 1], k) === 1) ? `${P_DAY(ks[0])}–${P_DAY(ks[ks.length - 1])}` : ks.map(P_DAY).join(', ');
const pSteps = t => String(t || '').split(/(?<=[.!])\s+(?=[A-Z0-9])/).map(x => x.trim()).filter(Boolean);
function mpPrintSheet() {
  const S = sheet, keys = sbWkKeys(S.sun), pg = S.pages;
  const range = `${dfmt(parseKey(keys[0]), { day: 'numeric', month: 'short' })} – ${dfmt(parseKey(keys[6]), { day: 'numeric', month: 'short' })}`;
  const has = SB_KIND_IDS.some(kd => keys.some(k => sb().plan[kd][k]));
  const P = [['week', '🗓️ The week, for the fridge', 'Who eats what each day, and when to prep. 1 A4.'], ['recipes', '👩‍🍳 How to make it', 'Every meal of the week, step by step. 1 or 2 A4.'],
    ['shop', '🛒 Shopping list by supermarket section', 'With amounts, and room to write in every section, pets and cleaning too. 1 A4.'], ['meals', '🍽️ Shopping list per meal', 'The same shopping, laid out per meal. 1 A4.']];
  return ['🖨️ Print the week', `<p class="sb-ed-q">Week of <b>${esc(range)}</b></p>
    <div class="sb-wnav"><button class="btn sm soft" data-act="mp-pr-sun" data-v="-7">‹ Week before</button><button class="btn sm soft" data-act="mp-pr-sun" data-v="7">Week after ›</button></div>
    ${has ? '' : '<p class="muted">Nothing is planned for this week yet. The shopping list pages still print, with room to write.</p>'}
    <ul class="mpr-pages">${P.map(([id, t, d]) => `<li><button class="nx-tick" data-act="mp-pr-page" data-v="${id}" aria-pressed="${!!pg[id]}">${pg[id] ? '✓' : ''}</button><span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ul>
    <p class="muted sb-note">Prints on A4. In the print window, choose your printer or "Save as PDF".</p>`,
    `<button class="btn soft" data-act="close">Close</button><span class="spacer"></span><button class="btn primary" data-act="mp-pr-go" ${Object.values(pg).some(Boolean) ? '' : 'disabled'}>🖨️ Print</button>`];
}
function mpPrintOpen(sun, only) {
  const d = today(), s = sun || keyOf(sbSunday(d));
  if (sheet) closeSheet();
  openSheet({ kind: 'mp-print', sun: s, pages: only === 'shop' ? { shop: true, meals: true } : { week: true, recipes: true, shop: true, meals: true } });
}
// The pages, as HTML. Meals get a number, so the fridge page points to the recipe.
function mpPrintHtml(sun, pages) {
  const keys = sbWkKeys(sun), W = shopWeek(keys), D = sb();
  const range = `${dfmt(parseKey(keys[0]), { day: 'numeric', month: 'long' })} – ${dfmt(parseKey(keys[6]), { day: 'numeric', month: 'long' })}`;
  const meals = W.perMeal, num = new Map(meals.map((m, i) => [m.key, i + 1])), mealOf = (kind, k) => meals.find(m => m.kind === kind && m.days.includes(k));
  const kinds = SB_KIND_IDS.filter(kd => keys.some(k => D.plan[kd][k]));
  const head = (ico, t, sub) => `<header class="mpr-h"><h1>${ico} ${esc(t)}</h1><p>${esc(sub)}</p></header>`;
  let h = '';
  if (pages.week) {
    const note = (kind, k) => { const hm = sbHowMade(kind, k); if (!hm) return '';
      if (kind === 'dinner') return hm.thawOnly ? '🧊 freezer · reheat' : `🔥 ${sbOf(kind, k).min || 30} min${hm.batch === 2 ? ' · cook 2×' : ''}`;
      if (hm.spot) return '🔪 make fresh';
      if (hm.frz) return '🧊 freezer';
      return `🥶 fridge · made ${P_DAY(hm.day)}`; };
    const cell = (kind, k) => { const b = sbOf(kind, k); if (!b) return '<td class="mpr-empty">—</td>'; const m = mealOf(kind, k);
      return `<td><div class="mpr-cell"><span class="mpr-e">${b.e}</span><span><b>${esc(b.n)}</b><small>${esc(note(kind, k))}</small></span>${m ? `<i class="mpr-n">${num.get(m.key)}</i>` : ''}</div></td>`; };
    // When to prep: what gets made ahead (and what comes out of the freezer), per moment.
    const prep = new Map(), put = (day, at, kind, b, k, ico, verb) => { const g = prep.get(day + '|' + at) || { day, at, l: new Map() }; const id = kind + b.id + verb;
      const x = g.l.get(id) || { ico, verb, b, kind, eat: [] }; x.eat.push(k); g.l.set(id, x); prep.set(day + '|' + at, g); };
    for (const k of keys) for (const kind of SB_KIND_IDS) { const hm = sbHowMade(kind, k), b = sbOf(kind, k); if (!hm || hm.spot || hm.cook) continue;
      if (hm.thawOnly) { put(keyOf(addDays(parseKey(k), -1)), sbEve(), kind, b, k, '🧊', 'Take out of the freezer:'); continue; }
      put(hm.day, hm.at || '', kind, b, k, hm.frz ? '🧊' : SB_KINDS[kind].ico, hm.frz ? 'Make and freeze:' : 'Make:'); }
    const sched = [...prep.values()].sort((a, b) => (a.day + a.at).localeCompare(b.day + b.at));
    h += `<section class="mpr-page mpr-fit mpr-week"><div class="mpr-in">${head('🗓️', 'Our week', range)}
      <table class="mpr-grid"><thead><tr><th></th>${kinds.map(kd => `<th>${SB_KINDS[kd].ico} ${esc(SB_KINDS[kd].l)}</th>`).join('')}</tr></thead>
      <tbody>${keys.map(k => `<tr class="${[0, 6].includes(parseKey(k).getDay()) ? 'we' : ''}"><th><b>${esc(dfmt(parseKey(k), { weekday: 'long' }))}</b><small>${esc(dfmt(parseKey(k), { day: 'numeric', month: 'short' }))}</small></th>${kinds.map(kd => cell(kd, k)).join('')}</tr>`).join('')}</tbody></table>
      ${kinds.length ? '' : '<p class="mpr-none">Nothing planned for this week yet.</p>'}
      ${sched.length ? `<h2>🔪 When to prep</h2><ul class="mpr-sched">${sched.map(g => `<li><b>${esc(dfmt(parseKey(g.day), { weekday: 'long' }))}${g.at ? `<small>${esc(g.at)}</small>` : ''}</b><span>${[...g.l.values()].map(x => `${x.ico} ${esc(x.verb)} <b>${esc(x.b.n)}</b> <small>(${SB_KINDS[x.kind].l.toLowerCase()}, for ${esc(pDays(x.eat))})</small>`).join('<br>')}</span></li>`).join('')}</ul>` : ''}
      <p class="mpr-foot">The number in each box is the recipe on the “How to make it” page. Dinner is cooked for 4. 🥶 = ready in the fridge · 🧊 = take it out of the freezer the evening before.</p></div></section>`;
  }
  if (pages.recipes) {
    const card = (m, i) => { const b = m.b, K = SB_KINDS[m.kind], steps = m.kind === 'snack' ? ['Put everything in a lunch box or small tubs.', 'Keep it in the fridge until you eat it.'] : pSteps(b.how);
      const what = m.kind === 'dinner' ? (b.shop || []) : b.parts.map(x => x.t);
      return `<article class="mpr-rec"><h3><i class="mpr-n">${i + 1}</i>${b.e} ${esc(b.n)}</h3><p class="mpr-meta">${K.ico} ${esc(K.l)} · ${esc(pDays(m.days))}${m.kind === 'dinner' ? ` · for 4 · ⏱ ${b.min || 30} min` : b.nc ? ' · no cooking' : ''}${m.frz.length === m.days.length ? ' · 🧊 from the freezer' : ''}</p>
        <h4>${m.kind === 'dinner' ? 'You need (for 4)' : m.kind === 'snack' ? 'In the box' : 'For 1 portion'}</h4><ul>${what.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        ${steps.length ? `<h4>Steps</h4><ol>${steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}</article>`; };
    const home = W.recipes.map(r => { const R = SB_R[r]; return `<article class="mpr-rec"><h3>${R.e} ${esc(R.t)} <small>homemade</small></h3><p class="mpr-meta">Makes ${esc(R.makes || '')}${R.keeps ? ` · keeps ${esc(R.keeps)}` : ''}</p>
      <h4>You need</h4><ul>${R.ing.map(t => `<li>${esc(t)}</li>`).join('')}</ul><h4>Steps</h4><ol>${pSteps(R.how).map(t => `<li>${esc(t)}</li>`).join('')}</ol></article>`; }).join('');
    h += `<section class="mpr-page mpr-flow mpr-recs">${head('👩‍🍳', 'How to make it', range)}<div class="mpr-cols">${meals.map(card).join('')}${home}</div>${meals.length ? '' : '<p class="mpr-none">Nothing planned for this week yet.</p>'}</section>`;
  }
  // Shopping: the week's meal prep plus what's on the list yourself (not ticked off).
  const S = state.shop || { manual: [], done: [] }, done = new Set(S.done || []), inWeek = new Set(W.list.map(i => shopKey(i.name)));
  const extra = (S.manual || []).filter(m => !done.has('m:' + m.id)).map(shopView).filter(v => !inWeek.has(shopKey(v.name))).map(v => ({ name: v.name, amt: v.amt, sec: shopSec(v.name) }));
  if (pages.shop) {
    const all = [...W.list, ...extra], by = new Map(SHOP_SECS.map(x => [x[0], []])); all.forEach(i => by.get(i.sec).push(i));
    const sec = x => { const l = by.get(x[0]).sort((a, b) => a.name.localeCompare(b.name)); if (x[0] === 'other' && !l.length) return '';
      return `<div class="mpr-sec s-${x[0]}"><h3>${x[1]} ${esc(x[2])}</h3><ul>${l.map(i => `<li><i class="mpr-box"></i><span>${esc(i.name)}</span><em>${esc(i.amt || '')}</em></li>`).join('')}${'<li class="mpr-blank"><i class="mpr-box"></i><span></span></li>'.repeat(x[3])}</ul></div>`; };
    h += `<section class="mpr-page mpr-fit mpr-shop"><div class="mpr-in">${head('🛒', 'Shopping list', `Week of ${range} · by supermarket section`)}<div class="mpr-scols">${SHOP_SECS.map(sec).join('')}</div>
      <p class="mpr-foot">Amounts are for everything planned this week; dinners are for 4. Write anything else on the empty lines.</p></div></section>`;
  }
  if (pages.meals) {
    const mcard = m => `<div class="mpr-sec mpr-msec"><h3><i class="mpr-n">${num.get(m.key)}</i>${m.b.e} ${esc(m.b.n)}</h3><p class="mpr-meta">${SB_KINDS[m.kind].ico} ${esc(pDays(m.days))}${m.kind === 'dinner' ? ' · for 4' : m.days.length > 1 ? ` · ${m.days.length} portions` : ''}</p>
      ${m.items.length ? `<ul>${m.items.map(i => `<li><i class="mpr-box"></i><span>${esc(i.name)}</span><em>${esc(i.amt || '')}</em></li>`).join('')}</ul>` : `<p class="mpr-meta">${m.frz.length === m.days.length ? '🧊 From the freezer: nothing to buy.' : 'Nothing to buy.'}</p>`}</div>`;
    h += `<section class="mpr-page mpr-fit mpr-shop mpr-permeal"><div class="mpr-in">${head('🍽️', 'Shopping per meal', `Week of ${range}`)}<div class="mpr-scols">${meals.map(mcard).join('')}
      ${extra.length ? `<div class="mpr-sec"><h3>📝 Also on the list</h3><ul>${extra.map(i => `<li><i class="mpr-box"></i><span>${esc(i.name)}</span><em>${esc(i.amt || '')}</em></li>`).join('')}</ul></div>` : ''}</div>
      ${meals.length ? '' : '<p class="mpr-none">Nothing planned for this week yet.</p>'}<p class="mpr-foot">Shared ingredients show under every meal that uses them; the other page adds them up.</p></div></section>`;
  }
  return h;
}
// Pages that must fit one A4 get smaller, step by step, until they do (first the empty lines, then the letters).
function mpFit(root) {
  const mm = 96 / 25.4, H = 275 * mm;
  root.querySelectorAll('.mpr-fit').forEach(pg => { const inn = pg.querySelector('.mpr-in'); let f = 10.5;
    inn.style.fontSize = f + 'pt';
    while (inn.scrollHeight > H && f > 8) { f -= .5; inn.style.fontSize = f + 'pt'; }
    // Every section keeps at least 5 empty lines to write on; only lines above that are taken away.
    const blanks = [...inn.querySelectorAll('.mpr-blank')];
    while (inn.scrollHeight > H && blanks.length > 0) { const sec = [...new Set(blanks.map(b => b.parentNode))].sort((a, b) => b.querySelectorAll('.mpr-blank').length - a.querySelectorAll('.mpr-blank').length)[0];
      const b = sec && [...sec.querySelectorAll('.mpr-blank')].pop(); if (!b || sec.querySelectorAll('.mpr-blank').length <= 5) break; b.remove(); blanks.splice(blanks.indexOf(b), 1); }
    while (inn.scrollHeight > H && f > 7) { f -= .5; inn.style.fontSize = f + 'pt'; }
    // Still too much for one sheet: let it run onto a second page rather than cut anything off.
    if (inn.scrollHeight > H) pg.classList.add('mpr-more'); });
}
function mpPrint(sun, pages) {
  let pr = document.getElementById('print-root'); if (!pr) { pr = document.createElement('div'); pr.id = 'print-root'; document.body.append(pr); }
  pr.className = 'mpr-print'; pr.innerHTML = mpPrintHtml(sun, pages);
  pr.style.cssText = 'display:block;position:absolute;left:-10000px;top:0;width:190mm;visibility:hidden'; mpFit(pr); pr.style.cssText = '';
  const t = document.title; document.title = `Week ${sun}`;
  const after = () => { pr.className = ''; window.removeEventListener('afterprint', after); };
  window.addEventListener('afterprint', after); window.print(); setTimeout(() => { document.title = t; }, 1000);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="mp-pr"]'); if (!t) return;
  const v = t.dataset.v;
  switch (t.dataset.act) {
    case 'mp-pr-open': mpPrintOpen(v || null, t.dataset.only); return;
    case 'mp-pr-sun': if (sheet) { sheet.sun = keyOf(addDays(parseKey(sheet.sun), Number(v))); renderSheet(); } return;
    case 'mp-pr-page': if (sheet) { sheet.pages[v] = !sheet.pages[v]; sheet.keepScroll = true; renderSheet(); } return;
    case 'mp-pr-go': if (sheet) mpPrint(sheet.sun, sheet.pages); return;
  }
});
