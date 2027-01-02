'use strict';
// Meal prep: breakfasts and lunches of about 400 kcal you can make 1 or 2 days ahead, and snack boxes of
// 300–400 kcal (one protein, one fibre and one soul part each). Pick per day or for the rest of the week;
// a snack box covers all the snack moments of a day. Every option can be changed: once, or always.

/* ---------- Recipes ---------- */
const SB_R = {
  bars:   { t: 'No-bake protein bars', e: '🍫', makes: '8 bars, ~145 kcal each', keeps: '1 week in the fridge',
            ing: ['Oats (100 g)', 'Protein powder (60 g)', 'Peanut butter (60 g)', 'Honey (60 g)', 'Milk'],
            how: 'Mix everything with a splash of milk until it sticks. Press into a tin lined with baking paper, chill 2 hours and cut into 8 bars.' },
  eggmuf: { t: 'Egg muffins', e: '🧁', makes: '6 muffins, ~105 kcal each', keeps: '4 days in the fridge, or freeze',
            ing: ['Eggs (6)', '30+ cheese, grated (50 g)', 'Pepper or spinach'],
            how: 'Whisk the eggs with the cheese and diced pepper or spinach. Pour into a muffin tin and bake 20 minutes at 180 °C.' },
  oatmuf: { t: 'Baked oat muffins', e: '🫐', makes: '12 muffins, ~105 kcal each', keeps: '5 days in the fridge, freezes well',
            ing: ['Oats (200 g)', 'Ripe bananas (2)', 'Eggs (2)', 'Milk (250 ml)', 'Baking powder', 'Cinnamon', 'Blueberries (100 g)'],
            how: 'Blend oats, bananas, eggs, milk, 1 tsp baking powder and cinnamon. Stir in the blueberries, fill a muffin tin and bake 20–25 minutes at 180 °C.' },
  bocook: { t: 'Banana-oat cookies', e: '🍪', makes: '12 cookies, ~60 kcal each', keeps: '4–5 days in a tin',
            ing: ['Ripe bananas (2)', 'Oats (100 g)', 'Dark chocolate chips (30 g)'],
            how: 'Mash the bananas, mix with oats and chocolate chips. Make 12 small heaps on baking paper and bake 15 minutes at 180 °C.' },
  teriyaki: { t: 'Teriyaki sauce', e: '🥢', makes: 'about 150 ml, for 8–10 boxes', keeps: '1 week in a jar in the fridge',
            ing: ['Soy sauce (75 ml)', 'Honey (3 tbsp)', 'Garlic (1 clove)', 'Ground ginger (½ tsp)', 'Cornflour (1 tsp)'],
            how: 'Warm the soy sauce, honey, 4 tbsp water, grated garlic and ginger in a small pan. Stir in the cornflour mixed with a little cold water and let it thicken for 1 minute. Cool and keep in a jar.' },
  chick:  { t: 'Roasted chickpeas', e: '🫘', makes: '4 portions, ~90 kcal each', keeps: '3–4 days in a jar',
            ing: ['Chickpeas (1 can)', 'Oil', 'Paprika powder', 'Salt'],
            how: 'Drain and pat the chickpeas dry. Toss with 1 tbsp oil, paprika and salt. Bake 30–35 minutes at 200 °C until crunchy.' },
  dates:  { t: '"Snickers" dates', e: '🌰', makes: 'per date ~80 kcal', keeps: '1 week in the fridge',
            ing: ['Medjool dates', 'Peanut butter', 'Dark chocolate', 'Sea salt'],
            how: 'Pit a date, fill with 1 tsp peanut butter, dip in 5 g melted dark chocolate and add a pinch of sea salt. Chill until set.' },
  bark:   { t: 'Chocolate bark', e: '🍫', makes: '8 pieces, ~90 kcal each', keeps: 'weeks in a tin',
            ing: ['Dark chocolate (100 g)', 'Pretzels or nuts (30 g)'],
            how: 'Melt the chocolate, spread thin on baking paper and sprinkle with broken pretzels or nuts. Break into 8 pieces once set.' },
  skymuf: { t: 'Skyr protein muffins', e: '🧁', makes: '6 muffins, ~110 kcal each', keeps: '4 days in the fridge',
            ing: ['Skyr (250 g)', 'Eggs (2)', 'Oats (60 g)', 'Protein powder (30 g)', 'Baking powder'],
            how: 'Mix skyr, eggs, oats, protein powder and 1 tsp baking powder. Fill a muffin tin and bake 20–25 minutes at 180 °C.' },
  mousse: { t: 'Cottage cheese mousse', e: '🥄', makes: '1 portion of 200 g, ~200 kcal', keeps: '3 days in the fridge',
            ing: ['Cottage cheese (200 g tub)', 'Cocoa powder or vanilla'],
            how: 'Blend the cottage cheese with 1 tsp cocoa or vanilla until completely smooth.' },
  seedcr: { t: 'Seed crackers', e: '🌾', makes: '16 crackers, ~60 kcal each', keeps: '2 weeks in a tin',
            ing: ['Oats (60 g)', 'Sunflower seeds (40 g)', 'Pumpkin seeds (40 g)', 'Linseed (40 g)', 'Chia seeds (20 g)', 'Salt'],
            how: 'Mix everything with 200 ml water and a pinch of salt. Leave 10 minutes, spread thin on baking paper and bake about 1 hour at 160 °C. Break into 16 pieces.' },
  pbcook: { t: 'Peanut butter cookies', e: '🥜', makes: '14 cookies, ~75 kcal each', keeps: '1 week in a tin',
            ing: ['Peanut butter (125 g)', 'Egg (1)', 'Sugar (60 g)'],
            how: 'Mix the three ingredients, make 14 small balls, press flat with a fork and bake 10 minutes at 180 °C.' },
  bnbread: { t: 'Healthier banana bread', e: '🍞', makes: '10 slices, ~150 kcal each', keeps: '4 days, or freeze slices',
             ing: ['Ripe bananas (3)', 'Eggs (2)', 'Oats, blended (150 g)', 'Wholewheat flour (100 g)', 'Honey (40 g)', 'Baking powder', 'Walnuts (30 g)'],
             how: 'Mash the bananas, mix with eggs and honey, then the blended oats, flour, 2 tsp baking powder and walnuts. Bake 45–50 minutes at 175 °C in a loaf tin.' },
  frit:    { t: 'Veggie frittata', e: '🍳', makes: '4 wedges, ~220 kcal each', keeps: '3 days in the fridge',
             ing: ['Eggs (8)', 'Light feta (100 g)', 'Spinach and pepper (200 g)'],
             how: 'Whisk the eggs, stir in the vegetables and crumbled feta. Pour into an oven dish and bake 25 minutes at 180 °C. Cut into 4.' },
  lsauce:  { t: 'Lentil tomato sauce', e: '🍅', makes: '4 portions of 200 g, ~150 kcal each', keeps: '3 days, or freeze',
             ing: ['Red lentils (100 g)', 'Chopped tomatoes (2 cans)', 'Onion', 'Garlic', 'Italian herbs'],
             how: 'Fry the onion and garlic, add lentils, tomatoes, herbs and 200 ml water. Simmer 20 minutes until the lentils are soft.' },
  chili:   { t: 'Chili con carne', e: '🌶️', makes: '4 portions of 300 g, ~280 kcal each', keeps: '3 days, freezes well',
             ing: ['Lean minced beef (300 g)', 'Kidney beans (1 can)', 'Chopped tomatoes (1 can)', 'Pepper', 'Onion', 'Chili spices'],
             how: 'Brown the mince with the onion, add pepper, spices, tomatoes and beans. Simmer 20 minutes.' },
  lsoup:   { t: 'Red lentil soup', e: '🍲', makes: '4 bowls of 400 ml, ~290 kcal each', keeps: '3 days, freezes well',
             ing: ['Red lentils (250 g)', 'Carrots (2)', 'Onion', 'Chopped tomatoes (1 can)', 'Vegetable stock', 'Cumin'],
             how: 'Fry onion and carrot, add lentils, tomatoes, 1 litre stock and 1 tsp cumin. Simmer 20 minutes and blend.' },
  quiche:  { t: 'Crustless veggie quiche', e: '🥧', makes: '4 pieces, ~280 kcal each', keeps: '3 days in the fridge',
             ing: ['Eggs (6)', 'Milk (200 ml)', '30+ cheese, grated (100 g)', 'Leek, mushrooms, pepper (300 g)'],
             how: 'Fry the vegetables briefly. Whisk eggs, milk and cheese, pour over the vegetables in an oven dish and bake 35 minutes at 180 °C.' },
};

/* ---------- Snack boxes ---------- */
// [id, emoji, name, keeps-a-week, sweet or salty, protein, fibre, soul, topping?]
// A part: [text, kcal, shopping names] or [text, kcal, null, recipe id] for homemade.
const WASA = 'Wasa (knäckebröd)';
const SB_BOXES = [
  ['pudding-apple', '🍮', 'Pudding & apple', true, 'sweet', ['High-protein pudding (200 g)', 150, ['High-protein pudding']], ['1 apple', 85, ['Apples']], ['2 Tiny Tony\'s (mini Tony\'s Chocolonely bars)', 95, ['Tony\'s Chocolonely Tiny Tony\'s']]],
  ['eggs-crunch', '🥚', 'Eggs & Wasa', true, 'salty', ['2 boiled eggs (about 110 g), sliced on the Wasa', 155, ['Ready-boiled eggs']], ['2 Wasa (20 g) with light cream cheese & cucumber', 105, [WASA, 'Light cream cheese', 'Cucumber']], ['15 g pretzels', 60, ['Pretzels']]],
  ['skyr-wafel', '🧇', 'Skyr & stroopwafel', true, 'sweet', ['Skyr cup (150 g)', 95, ['Skyr cups']], ['1 pear', 90, ['Pears']], ['1 stroopwafel', 130, ['Stroopwafels']]],
  ['cottage-choc', '🧀', 'Cottage cheese & dark chocolate', true, 'sweet', ['Cottage cheese (200 g tub), on the Wasa', 190, ['Cottage cheese 200 g']], ['2 Wasa (20 g) + cherry tomatoes', 90, ['Cherry tomatoes', WASA]], ['15 g dark chocolate', 80, ['Dark chocolate 70%']]],
  ['pudding-drop', '🍬', 'Pudding & liquorice', true, 'sweet', ['High-protein pudding (200 g)', 150, ['High-protein pudding']], ['2 mandarins', 70, ['Mandarins']], ['30 g liquorice (drop)', 100, ['Liquorice (drop)']]],
  ['skyr-crisps', '🥔', 'Skyr & crisps', true, 'salty', ['Skyr cup (150 g)', 95, ['Skyr cups']], ['1 apple', 85, ['Apples']], ['25 g oven-baked crisps', 110, ['Oven-baked crisps']], ['1 tsp honey on the skyr', 21, ['Honey']]],
  ['eggs-choc', '🍫', 'Eggs, pear & chocolate', true, 'sweet', ['2 boiled eggs (about 110 g)', 155, ['Ready-boiled eggs']], ['1 pear', 90, ['Pears']], ['20 g dark chocolate', 110, ['Dark chocolate 70%']]],
  ['drink-kitkat', '🥤', 'Protein drink & KitKat', true, 'sweet', ['High-protein drink (250 ml)', 165, ['High-protein drink']], ['1 apple', 85, ['Apples']], ['KitKat 2-finger', 105, ['KitKat 2-finger']]],
  ['jerky-nuts', '🥩', 'Jerky & pistachios', true, 'salty', ['Beef jerky (25 g) + Babybel Light', 115, ['Beef jerky', 'Babybel Light']], ['2 kiwis', 90, ['Kiwis']], ['20 g salted pistachios', 115, ['Salted pistachios']]],
  ['cottage-rye', '🌿', 'Cottage cheese & rye', true, 'salty', ['Cottage cheese (200 g tub), on the rye bread', 190, ['Cottage cheese 200 g']], ['1 slice rye bread (40 g) + 100 g snack cucumbers', 110, ['Rye bread (roggebrood)', 'Snack cucumbers']], ['Seaweed snack', 25, ['Seaweed snack']]],
  ['mozza', '🍅', 'Mini Italian', false, 'salty', ['Mozzarella light balls (75 g), on the rye bread', 130, ['Mozzarella light mini balls']], ['1 slice rye bread (40 g) with 1 tsp pesto + cherry tomatoes', 130, ['Rye bread (roggebrood)', 'Pesto', 'Cherry tomatoes']], ['4 TUC crackers', 95, ['TUC crackers']]],
  ['turkey-olives', '🫒', 'Turkey & olives', false, 'salty', ['100 g turkey breast slices, on the Wasa', 100, ['Turkey breast slices']], ['3 Wasa (30 g) + snack peppers', 135, [WASA, 'Snack peppers']], ['50 g olives', 70, ['Olives']], ['1 tsp pesto on the Wasa', 30, ['Pesto']]],
  ['quark-lotus', '🫐', 'Quark & Lotus', false, 'sweet', ['250 g low-fat quark', 140, ['Low-fat quark (magere kwark)']], ['125 g blueberries', 70, ['Blueberries']], ['2 Lotus biscuits', 75, ['Lotus Biscoff']], ['1 tsp honey', 21, ['Honey']]],
  ['edamame', '🫛', 'Edamame & sweets', false, 'sweet', ['150 g edamame (thawed)', 190, ['Frozen shelled edamame']], ['2 mandarins', 70, ['Mandarins']], ['Mini bag of sweets', 70, ['Mini bags of sweets']]],
  ['chicken-hummus', '🍗', 'Chicken & hummus', false, 'salty', ['100 g grilled chicken pieces', 140, ['Grilled chicken pieces']], ['100 g sugar snaps + 30 g hummus', 125, ['Sugar snap peas', 'Hummus']], ['20 g salted sticks (zoute stengels)', 75, ['Salted sticks (zoute stengels)']]],
  ['tuna-mix', '🐟', 'Tuna & Japanese mix', true, 'salty', ['Small can of tuna in water, on the Wasa', 110, ['Tuna in water, small cans']], ['2 Wasa (20 g) + cherry tomatoes', 90, ['Cherry tomatoes', WASA]], ['25 g Japanese mix (Japanse mix)', 120, ['Japanese mix (Japanse mix)']], ['1 tsp light mayonnaise with the tuna', 15, ['Light mayonnaise']]],
  ['dutch', '🇳🇱', 'Dutch classic', true, 'sweet', ['2 slices 30+ cheese (40 g), on the rye bread', 110, ['30+ cheese slices']], ['1 slice rye bread (40 g) + 1 apple', 165, ['Rye bread (roggebrood)', 'Apples']], ['1 slice ontbijtkoek (25 g)', 80, ['Ontbijtkoek']]],
  ['yog-cookies', '🍪', 'Protein yoghurt & cookies', false, 'sweet', ['High-protein yoghurt cup', 140, ['High-protein yoghurt cups']], ['2 banana-oat cookies', 120, null, 'bocook'], ['Rice cake with milk chocolate (chocolade rijstwafel)', 85, ['Chocolate rice cakes (chocolade rijstwafels)']]],
  ['eggmuf-bark', '🧁', 'Egg muffins & bark', false, 'sweet', ['2 egg muffins', 210, null, 'eggmuf'], ['100 g snack cucumbers', 30, ['Snack cucumbers']], ['1 piece chocolate bark', 90, null, 'bark']],
  ['bake-trio', '👩‍🍳', 'Homemade trio', false, 'sweet', ['1 no-bake protein bar', 145, null, 'bars'], ['1 baked oat muffin', 105, null, 'oatmuf'], ['1 "Snickers" date', 80, null, 'dates']],
  ['skymuf-pb', '🥜', 'Skyr muffins & PB cookie', false, 'sweet', ['2 skyr protein muffins', 220, null, 'skymuf'], ['2 mandarins', 70, ['Mandarins']], ['1 peanut butter cookie', 75, null, 'pbcook']],
  ['mousse-bark', '🥄', 'Chocolate mousse box', false, 'sweet', ['Cottage cheese mousse (200 g)', 200, null, 'mousse'], ['125 g raspberries', 45, ['Raspberries']], ['1 piece chocolate bark', 90, null, 'bark']],
  ['skyr-muffin', '🥣', 'Skyr, oat muffin & date', false, 'sweet', ['Skyr (200 g)', 127, ['Skyr']], ['1 baked oat muffin', 105, null, 'oatmuf'], ['1 "Snickers" date', 80, null, 'dates']],
  ['eggs-seeds', '🌾', 'Eggs & seed crackers', true, 'sweet', ['2 boiled eggs (about 110 g), sliced on the crackers', 155, ['Ready-boiled eggs']], ['2 seed crackers', 120, null, 'seedcr'], ['2 Lotus biscuits', 75, ['Lotus Biscoff']]],
  ['salty', '🧂', 'The salty one', false, 'salty', ['Beef jerky (25 g) + Babybel Light', 115, ['Beef jerky', 'Babybel Light']], ['1 portion roasted chickpeas', 90, null, 'chick'], ['25 g Japanese mix (Japanse mix)', 120, ['Japanese mix (Japanse mix)']]],
  ...RB_BOXES,
].map(([id, e, n, wp, taste, p, f, s, tp]) => {
  const part = (x, role) => x && { role, t: x[0], kcal: x[1], buy: x[2] || [], r: x[3] || null };
  const parts = [part(p, 'p'), part(f, 'f'), part(s, 's'), part(tp, 't')].filter(Boolean), home = parts.some(x => x.r);
  return { id, e, n, wp, parts, kcal: parts.reduce((a, x) => a + x.kcal, 0), home, cat: home ? 'home' : taste, nc: !home, src: RB_BOX_SRC[id] || null };
});
Object.assign(SB_R, RB_R, {
  vegmuf: { t: 'Cheese & veg muffins', e: '🧁', makes: '12 muffins, ~115 kcal each', keeps: '4 days in the fridge, or freeze up to 2 months',
            ing: ['Eggs (4)', 'Self-raising flour (150 g)', 'Cottage cheese (200 g)', '30+ cheese, grated (75 g)', 'Courgette (1)', 'Carrot (1)', 'Spring onions (2)', 'Milk (100 ml)'],
            how: 'Grate the courgette and carrot and squeeze out the water; slice the spring onion. Whisk the eggs with the milk and cottage cheese, stir in the flour, then the vegetables and most of the cheese. Divide over a greased 12-hole muffin tin, the rest of the cheese on top. 20–25 minutes at 180 °C.' },
  hcmuf:  { t: 'Ham, cheese & spinach muffins', e: '🧁', makes: '12 muffins, ~110 kcal each', keeps: '4 days in the fridge, or freeze up to 2 months',
            ing: ['Eggs (4)', 'Self-raising flour (150 g)', 'Low-fat quark (200 g)', '30+ cheese, grated (60 g)', 'Lean ham (100 g)', 'Spinach (75 g)', 'Pepper and a pinch of nutmeg'],
            how: 'Chop the ham and spinach. Whisk the eggs with the quark, stir in the flour, then the ham, spinach and most of the cheese. Divide over a greased 12-hole muffin tin, the rest of the cheese on top. 20–25 minutes at 180 °C.' },
});

/* ---------- Breakfasts and lunches ---------- */
// [id, emoji, name, category, no cooking?, keeps, [[ingredient, kcal, shopping name(s), or 0 for a staple]], how]
// Bread and crispbread always come with something on them, and that counts.
const sbRoleOf = t => /pudding|yoghurt|skyr|quark|kwark|cottage|egg|cheese|ham|chicken|kipfilet|turkey|tuna|salmon|jerky|mozzarella|feta|edamame|falafel|lentil|chickpea|beans|chili|frittata|quiche|protein/i.test(t) ? 'p'
  : /jam|honey|syrup|appelstroop|peanut butter|cream cheese|hummus|pesto|mayo|halvarine|butter|salsa|sauce|hagelslag|seeds|walnut|almond|nuts|granola|cocoa|tzatziki|dressing|mustard|oil/i.test(t) ? 't'
  : /chocolate|tony|stroopwafel|liquorice|pretzel|crisps|kitkat|ontbijtkoek|lotus|sweets|sticks|japanese|tuc|olive|seaweed/i.test(t) ? 's' : 'f';
const MP_MEAL = (id, e, n, cat, nc, keeps, ing, how, src) => {
  const parts = ing.map(([t, kcal, buy]) => ({ role: sbRoleOf(t), t, kcal, buy: buy === 0 ? [] : buy ? [].concat(buy) : [t], r: null }));
  return { id, e, n, cat, nc, keeps, how, parts, kcal: parts.reduce((a, x) => a + x.kcal, 0), wp: false, home: !nc, src: src || null };
};
// Dinners are cooked for 4: the parts are your own portion (that's what gets logged), the shopping is for everyone.
const MP_DIN = (id, e, n, cat, frz, min, ing, shop, how, src) => {
  const parts = ing.map(([t, kcal]) => ({ role: null, t, kcal, buy: [], r: null }));
  return { id, e, n, cat, nc: false, keeps: frz ? '3 days' : '2 days', how, parts, kcal: parts.reduce((a, x) => a + x.kcal, 0), wp: false, home: true, frz, min, shop, src, serves: 4 };
};
// Options replaced by a version from the books (same id, so plans keep working).
const RB_REPLACES = new Set([...RB_BREAKFAST, ...RB_LUNCH].map(x => x[0]));
const BREAD = 'Wholegrain bread (volkoren)';
const PORRIDGE = 'Cook the oats with the milk for 3–4 minutes, stirring. Stir in the rest. Keeps 2 days in the fridge: warm 1–2 minutes in the microwave with a splash of milk.';
const MP_BREAKFAST = [
  // 🍞 Bread
  ['cheese-sw', '🧀', 'Cheese sandwiches & apple', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['Thin layer of halvarine (10 g)', 30, 'Halvarine'], ['2 slices 30+ cheese (40 g)', 110, '30+ cheese slices'], ['1 apple', 85, 'Apples']], 'Make the sandwiches the evening before and wrap them. Apple on the side.'],
  ['pbj-sw', '🥜', 'Peanut butter & jam sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['15 g peanut butter', 90, 'Peanut butter'], ['15 g jam', 35, 'Jam'], ['200 ml milk', 92, 'Milk']], 'One slice with peanut butter, one with jam (or both on both). A glass of milk with it.'],
  ['hagel-sw', '🍫', 'Cheese & hagelslag sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['Thin layer of halvarine (10 g)', 30, 'Halvarine'], ['1 slice 30+ cheese (20 g)', 55, '30+ cheese slices'], ['10 g chocolate sprinkles (hagelslag)', 40, 'Hagelslag'], ['150 ml milk', 70, 'Milk'], ['1 mandarin', 35, 'Mandarins']], 'One slice with cheese, one with hagelslag. Milk and a mandarin with it.'],
  ['ham-sw', '🥪', 'Ham & cheese sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['Thin layer of halvarine (10 g)', 30, 'Halvarine'], ['50 g lean ham', 55, 'Lean ham'], ['1 slice 30+ cheese (20 g)', 55, '30+ cheese slices'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['150 ml milk', 70, 'Milk']], 'Make the sandwiches the evening before and wrap them.'],
  ['egg-sw', '🥚', 'Egg sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['2 boiled eggs (about 110 g), sliced', 156, 'Ready-boiled eggs'], ['10 g light mayonnaise', 30, 'Light mayonnaise'], ['Cress', 5, 'Cress'], ['1 mandarin', 35, 'Mandarins']], 'Ready-boiled eggs from the shop mean no cooking. Slice them onto the bread with a little mayo and cress.'],
  ['kipfilet-sw', '🍗', 'Chicken sandwiches & skyr', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['Thin layer of halvarine (10 g)', 30, 'Halvarine'], ['50 g chicken breast slices (kipfilet)', 55, 'Chicken breast slices (kipfilet)'], ['Cucumber slices', 10, 'Cucumber'], ['150 g skyr with 1 tsp honey', 116, ['Skyr', 'Honey']]], 'Make the sandwiches the evening before. Skyr in a small tub.'],
  ['krentenbol', '🥯', 'Krentenbol with cheese', 'bread', true, '2 days', [['1 krentenbol (60 g)', 165, 'Krentenbollen'], ['Thin layer of halvarine (5 g)', 15, 'Halvarine'], ['1 slice 30+ cheese (20 g)', 55, '30+ cheese slices'], ['Skyr cup (150 g)', 95, 'Skyr cups'], ['1 apple', 85, 'Apples']], 'Cut the krentenbol open and fill with cheese. Skyr and an apple with it.'],
  ['rye-cheese-jam', '🍓', 'Rye bread with cheese & jam', 'bread', true, '2 days', [['2 slices rye bread (80 g)', 160, 'Rye bread (roggebrood)'], ['1 slice 30+ cheese (20 g)', 55, '30+ cheese slices'], ['15 g jam', 35, 'Jam'], ['Skyr cup (150 g)', 95, 'Skyr cups'], ['1 mandarin', 35, 'Mandarins']], 'One slice of rye with cheese, one with jam. Skyr and a mandarin with it.'],
  ['wasa-cottage', '🍐', 'Wasa with cottage cheese & jam', 'bread', true, '2 days (Wasa apart)', [['3 Wasa (knäckebröd, 30 g)', 105, WASA], ['150 g cottage cheese', 145, 'Cottage cheese'], ['15 g jam', 35, 'Jam'], ['1 pear', 90, 'Pears']], 'Keep the Wasa dry in a bag. Spread cottage cheese and jam on it when you eat, so it stays crunchy.'],
  ['rye-egg', '🥚', 'Rye bread & eggs', 'bread', true, '2 days', [['2 slices rye bread (80 g)', 160, 'Rye bread (roggebrood)'], ['2 boiled eggs (about 110 g)', 156, 'Ready-boiled eggs'], ['30 g light cream cheese', 45, 'Light cream cheese'], ['Cucumber slices', 15, 'Cucumber']], 'Spread the rye with cream cheese, eggs and cucumber on top. Make it the evening before, or in the morning.'],
  ['rye-pb', '🍌', 'Rye bread, peanut butter & banana', 'bread', true, '2 days', [['2 slices rye bread (80 g)', 160, 'Rye bread (roggebrood)'], ['20 g peanut butter', 120, 'Peanut butter'], ['1 banana', 105, 'Bananas']], 'Spread the rye with peanut butter and wrap it. Take the banana whole and slice it on top when you eat.'],
  ['rye-salmon', '🐟', 'Rye bread & smoked salmon', 'bread', true, '2 days', [['2 slices rye bread (80 g)', 160, 'Rye bread (roggebrood)'], ['30 g light cream cheese', 45, 'Light cream cheese'], ['50 g smoked salmon', 90, 'Smoked salmon'], ['Cucumber slices', 15, 'Cucumber'], ['1 boiled egg (about 55 g)', 78, 'Ready-boiled eggs']], 'Make the rye with cream cheese, salmon and cucumber, wrap it. Egg on the side.'],
  ['cottage-toast', '🍅', 'Cottage cheese & bread', 'bread', true, '2 days (bread apart)', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['150 g cottage cheese', 145, 'Cottage cheese'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['10 g pumpkin seeds', 55, 'Pumpkin seeds']], 'Cottage cheese with tomatoes and seeds in a tub, bread in a bag. Spread in the morning so the bread stays nice.'],
  ['ham-wrap', '🌯', 'Ham & cheese wrap', 'bread', true, '2 days', [['1 wholegrain wrap (60 g)', 180, 'Wholegrain wraps'], ['50 g lean ham', 55, 'Lean ham'], ['2 slices 30+ cheese (40 g)', 110, '30+ cheese slices'], ['20 g light cream cheese', 30, 'Light cream cheese'], ['Lettuce and tomato', 15, ['Lettuce', 'Tomatoes']]], 'Spread the wrap with cream cheese, fill and roll tightly. Wrap in foil.'],
  // 🥣 Yoghurt & oats
  ['por-berry', '🫐', 'Berry porridge', 'yog', false, '2 days', [['50 g oats', 190, 'Oats'], ['150 ml milk', 70, 'Milk'], ['100 g skyr, stirred in after cooking', 63, 'Skyr'], ['100 g frozen berries', 50, 'Frozen berries'], ['1 tsp honey', 21, 'Honey']], PORRIDGE],
  ['por-pb', '🥜', 'Peanut butter banana porridge', 'yog', false, '2 days', [['40 g oats', 150, 'Oats'], ['200 ml milk', 92, 'Milk'], ['15 g peanut butter', 90, 'Peanut butter'], ['½ banana', 53, 'Bananas']], PORRIDGE + ' Add the banana when you eat.'],
  ['por-choc', '🍫', 'Chocolate porridge', 'yog', false, '2 days', [['40 g oats', 150, 'Oats'], ['150 ml milk', 70, 'Milk'], ['100 g skyr, stirred in after cooking', 63, 'Skyr'], ['1 tsp cocoa powder', 10, 'Cocoa powder'], ['1 banana, mashed', 105, 'Bananas']], PORRIDGE],
  ['por-apple', '🍏', 'Apple pie porridge', 'yog', false, '2 days', [['40 g oats', 150, 'Oats'], ['200 ml milk', 92, 'Milk'], ['1 apple, grated and cooked along', 85, 'Apples'], ['Cinnamon', 0, 0], ['10 g walnuts', 65, 'Walnuts']], PORRIDGE + ' Walnuts on top when you eat.'],
  ['por-carrot', '🥕', 'Carrot cake porridge', 'yog', false, '2 days', [['40 g oats', 150, 'Oats'], ['200 ml milk', 92, 'Milk'], ['1 small carrot, grated and cooked along', 20, 'Carrots'], ['100 g low-fat quark, stirred in', 57, 'Low-fat quark (magere kwark)'], ['10 g walnuts', 65, 'Walnuts'], ['1 tsp honey', 21, 'Honey']], PORRIDGE + ' Cinnamon to taste.'],
  ['chia', '🥭', 'Mango chia pudding', 'yog', true, '2 days', [['30 g chia seeds', 150, 'Chia seeds'], ['200 ml milk', 92, 'Milk'], ['100 g low-fat quark', 57, 'Low-fat quark (magere kwark)'], ['100 g frozen mango', 60, 'Frozen mango'], ['1 tsp honey', 21, 'Honey']], 'Whisk chia, milk, quark and honey. Stir again after 10 minutes so it doesn\'t clump, mango on top. Overnight in the fridge.'],
  ['parfait', '🍓', 'Skyr parfait jar', 'yog', true, '2 days (granola apart)', [['200 g skyr', 127, 'Skyr'], ['100 g frozen berries', 50, 'Frozen berries'], ['45 g granola', 195, 'Granola'], ['1 tsp honey', 21, 'Honey']], 'Layer skyr and berries in a jar. Keep the granola in a small bag and add it in the morning so it stays crunchy.'],
  ['kwark-bowl', '🍌', 'Quark banana bowl', 'yog', true, '2 days (granola apart)', [['250 g low-fat quark', 140, 'Low-fat quark (magere kwark)'], ['1 banana', 105, 'Bananas'], ['30 g granola', 130, 'Granola']], 'Quark in a tub, banana whole next to it, granola in a small bag. Put it together in the morning.'],
  ['yog-muesli', '🥣', 'Yoghurt with muesli', 'yog', true, '2 days (muesli apart)', [['250 g low-fat yoghurt', 90, 'Low-fat yoghurt'], ['50 g muesli without raisins', 180, 'Muesli (no raisins)'], ['1 banana', 105, 'Bananas']], 'Yoghurt in a tub, muesli in a small bag so it stays crunchy, banana whole.'],
  ['pudding-granola', '🍮', 'Protein pudding & granola', 'yog', true, '2 days (granola apart)', [['High-protein pudding (200 g)', 150, 'High-protein pudding'], ['40 g granola', 175, 'Granola'], ['100 g frozen berries', 50, 'Frozen berries']], 'Thaw the berries in a tub overnight. Granola in a small bag.'],
  ['smoothie', '🥤', 'Banana oat smoothie', 'yog', true, '1 day', [['200 ml milk', 92, 'Milk'], ['1 banana', 105, 'Bananas'], ['30 g oats', 113, 'Oats'], ['15 g peanut butter', 90, 'Peanut butter']], 'Blend everything the evening before, into a bottle with a lid. Shake well in the morning.'],
  // 🥚 Eggs
  ['egg-muffins', '🧁', 'Egg muffins & cheese sandwich', 'eggs', false, '4 days', [['2 egg muffins', 210, null], ['1 slice wholegrain bread (35 g)', 85, BREAD], ['1 slice 30+ cheese (20 g) on the bread', 55, '30+ cheese slices'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes']], 'Bake a batch of egg muffins (see the recipes). Eat cold or warm 30 seconds in the microwave.'],
  ['burrito', '🌯', 'Breakfast burrito', 'eggs', false, '2 days', [['1 wholegrain wrap (60 g)', 180, 'Wholegrain wraps'], ['2 scrambled eggs', 156, 'Eggs'], ['20 g grated 30+ cheese', 55, '30+ cheese, grated'], ['2 tbsp salsa', 10, 'Salsa']], 'Scramble the eggs, let them cool, roll up in the wrap with cheese and salsa. Wrap in foil. Warm in a pan or microwave, or eat cold.'],
  ['frittata', '🍳', 'Frittata & bread', 'eggs', false, '3 days', [['¼ veggie frittata', 220, null], ['2 slices wholegrain bread (70 g)', 170, BREAD], ['20 g light cream cheese on the bread', 30, 'Light cream cheese']], 'Bake the frittata (see the recipes), cut into 4. Eat cold or warm.'],
  ['greek-box', '🫒', 'Greek breakfast box', 'eggs', true, '2 days', [['2 boiled eggs (about 110 g)', 156, 'Ready-boiled eggs'], ['1 slice rye bread (40 g)', 80, 'Rye bread (roggebrood)'], ['20 g light cream cheese on the rye', 30, 'Light cream cheese'], ['30 g light feta', 60, 'Light feta'], ['Cucumber and tomato', 35, ['Cucumber', 'Cherry tomatoes']], ['30 g olives', 40, 'Olives']], 'Ready-boiled eggs from the shop mean no cooking. Everything in a box with compartments.'],
  // 🧁 Baked ahead
  ['baked-oats', '🍰', 'Baked oats', 'baked', false, '2 days', [['40 g oats', 150, 'Oats'], ['1 egg (about 55 g)', 78, 'Eggs'], ['1 banana', 105, 'Bananas'], ['50 ml milk', 23, 'Milk'], ['50 g blueberries', 28, 'Blueberries']], 'Blend oats, egg, banana, milk and ½ tsp baking powder. Pour into an oven dish, berries on top, bake 25 minutes at 180 °C.'],
  ['pancakes', '🥞', 'Protein pancakes', 'baked', false, '2 days', [['40 g oats', 150, 'Oats'], ['1 egg (about 55 g)', 78, 'Eggs'], ['100 g low-fat quark', 57, 'Low-fat quark (magere kwark)'], ['1 banana', 105, 'Bananas'], ['½ tsp oil', 20, 0]], 'Blend everything and bake 4 small pancakes in a pan. Cool, store in a box. Eat cold or warm briefly.'],
  ['oat-muffins', '🫐', 'Oat muffins & skyr', 'baked', false, '5 days', [['2 baked oat muffins', 210, null], ['150 g skyr', 95, 'Skyr'], ['100 g frozen berries', 50, 'Frozen berries'], ['1 tsp honey', 21, 'Honey']], 'Bake a batch of oat muffins (see the recipes). Skyr with berries in a tub.'],
  ['banana-bread', '🍞', 'Banana bread & quark', 'baked', false, '4 days', [['2 slices healthier banana bread', 300, null], ['150 g low-fat quark', 85, 'Low-fat quark (magere kwark)']], 'Bake the banana bread (see the recipes) and cut into 10 slices. Freeze what you won\'t eat within 4 days.'],
  ['skyr-muffins', '🧁', 'Skyr muffins & banana', 'baked', false, '4 days', [['2 skyr protein muffins', 220, null], ['1 banana', 105, 'Bananas'], ['10 g almonds', 60, 'Almonds']], 'Bake a batch of skyr muffins (see the recipes).'],
].filter(x => !RB_REPLACES.has(x[0])).concat(RB_BREAKFAST).map(x => MP_MEAL(...x));
const MP_LUNCH = [
  // 🥪 Bread
  ['cheese-tomato-sw', '🧀', 'Cheese & tomato sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['Thin layer of halvarine (10 g)', 30, 'Halvarine'], ['2 slices 30+ cheese (40 g)', 110, '30+ cheese slices'], ['Tomato slices', 15, 'Tomatoes'], ['1 apple', 85, 'Apples']], 'Make the sandwiches the evening before; put the tomato on in the morning, or in a small tub, so the bread stays nice.'],
  ['chicken-pesto-sw', '🍗', 'Chicken & pesto sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['1 tsp pesto', 30, 'Pesto'], ['75 g chicken breast slices (kipfilet)', 80, 'Chicken breast slices (kipfilet)'], ['Rocket and tomato', 15, ['Rocket', 'Tomatoes']], ['1 pear', 90, 'Pears']], 'Spread the bread with pesto, chicken and rocket on top. Pear on the side.'],
  ['ham-mustard-sw', '🥪', 'Ham, cheese & mustard sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['Thin layer of halvarine (10 g)', 30, 'Halvarine'], ['A little mustard', 5, 'Mustard'], ['50 g lean ham', 55, 'Lean ham'], ['1 slice 30+ cheese (20 g)', 55, '30+ cheese slices'], ['Lettuce', 5, 'Lettuce'], ['2 mandarins', 70, 'Mandarins']], 'Make the sandwiches the evening before and wrap them.'],
  ['tuna-salad-sw', '🐟', 'Tuna salad sandwiches', 'bread', true, '1 day', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['60 g tuna salad (tonijnsalade)', 130, 'Tuna salad (tonijnsalade)'], ['Cucumber slices', 10, 'Cucumber'], ['1 apple', 85, 'Apples']], 'Ready-made tuna salad from the chilled shelf. Best made the evening before.'],
  ['hummus-sw', '🥙', 'Hummus & veggie sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['50 g hummus', 135, 'Hummus'], ['Cucumber, tomato and pepper', 30, ['Cucumber', 'Tomatoes', 'Peppers']], ['1 mandarin', 35, 'Mandarins']], 'Spread thickly with hummus, vegetables on top. Wrap tightly.'],
  ['cottage-sw', '🥒', 'Cottage cheese & cucumber sandwiches', 'bread', true, '2 days (bread apart)', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['150 g cottage cheese', 145, 'Cottage cheese'], ['Cucumber and tomato', 25, ['Cucumber', 'Tomatoes']], ['1 kiwi', 45, 'Kiwis']], 'Cottage cheese in a tub with salt and pepper, bread in a bag. Spread at lunch.'],
  ['appelstroop-sw', '🍎', 'Cheese & apple syrup sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['Thin layer of halvarine (10 g)', 30, 'Halvarine'], ['2 slices 30+ cheese (40 g)', 110, '30+ cheese slices'], ['1 tsp apple syrup (appelstroop)', 25, 'Appelstroop'], ['2 mandarins', 70, 'Mandarins']], 'The Dutch classic: cheese with a thin layer of appelstroop on top.'],
  ['wasa-lunch', '🍅', 'Wasa with cottage cheese & ham', 'bread', true, '2 days (Wasa apart)', [['4 Wasa (knäckebröd, 40 g)', 140, WASA], ['100 g cottage cheese', 95, 'Cottage cheese'], ['50 g lean ham', 55, 'Lean ham'], ['Tomato slices', 15, 'Tomatoes'], ['1 pear', 90, 'Pears']], 'Keep the Wasa dry in a bag. Top two with cottage cheese and tomato, two with ham, when you eat.'],
  ['chicken-avo-sw', '🥑', 'Chicken & avocado sandwiches', 'bread', true, '1 day', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['40 g avocado, mashed', 65, 'Avocado'], ['50 g chicken breast slices (kipfilet)', 55, 'Chicken breast slices (kipfilet)'], ['Tomato slices', 15, 'Tomatoes'], ['1 apple', 85, 'Apples']], 'Mash the avocado with a drop of lemon so it stays green. Best made the evening before.'],
  ['egg-sandwich', '🥚', 'Egg salad sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['2 boiled eggs (about 110 g), mashed', 156, 'Ready-boiled eggs'], ['15 g light mayonnaise', 45, 'Light mayonnaise'], ['Cress or lettuce', 5, 'Cress']], 'Mash ready-boiled eggs with mayo, salt and pepper. Keep in a tub and fill the bread in the morning.'],
  ['rye-platter', '🧀', 'Rye bread lunch box', 'box', true, '2 days', [['2 slices rye bread (80 g)', 160, 'Rye bread (roggebrood)'], ['1 slice 30+ cheese (20 g)', 55, '30+ cheese slices'], ['50 g lean ham', 55, 'Lean ham'], ['1 boiled egg (about 55 g)', 78, 'Ready-boiled eggs'], ['Cucumber and tomato', 30, ['Cucumber', 'Cherry tomatoes']]], 'Everything in a box with compartments; put cheese and ham on the rye at lunch.'],
  ['chickpea-salad', '🥫', 'Smashed chickpea sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['100 g chickpeas, mashed', 120, 'Chickpeas (can)'], ['15 g light mayonnaise', 45, 'Light mayonnaise'], ['Pickles and red onion', 10, ['Pickles (augurk)', 'Red onion']], ['10 g grated 30+ cheese', 25, '30+ cheese, grated'], ['Cucumber slices', 15, 'Cucumber']], 'Mash chickpeas with mayo, chopped pickles and onion, salt and pepper. Keep in a tub and fill the bread in the morning.'],
  // 🌯 Wraps
  ['tuna-wrap', '🐟', 'Tuna wrap', 'wrap', true, '1 day', [['1 wholegrain wrap (60 g)', 180, 'Wholegrain wraps'], ['Small can of tuna in water', 110, 'Tuna in water, small cans'], ['15 g light mayonnaise', 45, 'Light mayonnaise'], ['50 g sweetcorn', 45, 'Sweetcorn (can)'], ['Lettuce', 5, 'Lettuce']], 'Mix tuna, mayo and corn. Roll up in the wrap with lettuce, wrap in foil. Best made the evening before.'],
  ['greek-wrap', '🌯', 'Greek chicken wrap', 'wrap', true, '2 days', [['1 wholegrain wrap (60 g)', 180, 'Wholegrain wraps'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['40 g tzatziki', 45, 'Tzatziki'], ['Cucumber and tomato', 20, ['Cucumber', 'Tomatoes']], ['20 g light feta', 40, 'Light feta']], 'Spread the wrap with tzatziki, fill and roll tightly. Wrap in foil.'],
  ['turkey-wrap', '🦃', 'Turkey club wrap', 'wrap', true, '2 days', [['1 wholegrain wrap (60 g)', 180, 'Wholegrain wraps'], ['75 g turkey breast slices', 75, 'Turkey breast slices'], ['20 g light cream cheese', 30, 'Light cream cheese'], ['1 slice 30+ cheese (20 g)', 55, '30+ cheese slices'], ['Lettuce and tomato', 15, ['Lettuce', 'Tomatoes']], ['30 g avocado', 50, 'Avocado']], 'Spread the wrap with cream cheese, fill and roll tightly. Avocado stays green longer with a drop of lemon.'],
  ['hummus-wrap', '🥙', 'Hummus veggie wrap', 'wrap', true, '2 days', [['1 wholegrain wrap (60 g)', 180, 'Wholegrain wraps'], ['50 g hummus', 135, 'Hummus'], ['Cucumber, pepper and spinach', 45, ['Cucumber', 'Peppers', 'Spinach']], ['20 g light feta', 40, 'Light feta']], 'Spread thickly with hummus, fill with vegetables and feta, roll tightly.'],
  ['chicken-pita', '🫓', 'Chicken & tzatziki pita', 'wrap', true, '1 day', [['1 wholegrain pita (55 g)', 140, 'Wholegrain pita'], ['75 g chicken breast slices (kipfilet)', 80, 'Chicken breast slices (kipfilet)'], ['40 g tzatziki', 45, 'Tzatziki'], ['Cucumber, tomato and lettuce', 20, ['Cucumber', 'Tomatoes', 'Lettuce']], ['1 apple', 85, 'Apples']], 'Fill the pita the evening before, wrap in foil. Apple on the side.'],
  ['mezze', '🧆', 'Mezze box', 'box', true, '2 days', [['3 falafel balls', 170, 'Falafel (chilled)'], ['30 g hummus', 80, 'Hummus'], ['1 small wholegrain pita (55 g), to fill with the falafel & hummus', 140, 'Wholegrain pita'], ['Cucumber and tomato', 20, ['Cucumber', 'Cherry tomatoes']]], 'Everything in a box with compartments; fill the pita at lunch. Falafel is good cold, or warm it briefly.'],
  // 🥗 Salads
  ['pasta-chicken', '🍝', 'Chicken pesto pasta salad', 'salad', false, '2 days', [['150 g cooked wholegrain pasta (60 g dry)', 190, 'Wholegrain pasta'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['1 tbsp pesto', 80, 'Pesto'], ['Handful of spinach', 10, 'Spinach']], 'Cook the pasta, rinse cold and mix with everything. Keep in a box in the fridge.'],
  ['pasta-mozza', '🍅', 'Pasta caprese', 'salad', false, '2 days', [['150 g cooked wholegrain pasta (60 g dry)', 190, 'Wholegrain pasta'], ['1 tbsp pesto', 80, 'Pesto'], ['50 g light mozzarella balls', 85, 'Mozzarella light mini balls'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['Rocket', 5, 'Rocket']], 'Cook the pasta, rinse cold, mix with pesto, mozzarella and halved tomatoes. Rocket on top in the morning.'],
  ['couscous-feta', '🥗', 'Couscous, chickpea & feta', 'salad', false, '2 days', [['150 g cooked couscous (55 g dry)', 170, 'Wholegrain couscous'], ['75 g chickpeas', 90, 'Chickpeas (can)'], ['30 g light feta', 60, 'Light feta'], ['Cucumber and pepper', 25, ['Cucumber', 'Peppers']], ['1 tsp olive oil + lemon', 40, ['Lemons']]], 'Pour boiling water over the couscous, wait 5 minutes, fluff up. Mix with the rest.'],
  ['couscous-chicken', '🍗', 'Couscous, chicken & roasted veg', 'salad', false, '2 days', [['150 g cooked couscous (55 g dry)', 170, 'Wholegrain couscous'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['150 g roasted vegetables', 75, 'Courgette, pepper, red onion'], ['20 g hummus', 55, 'Hummus']], 'Roast a tray of vegetables for 25 minutes at 200 °C (enough for 2 days). Mix with couscous and chicken, hummus on top.'],
  ['quinoa-egg', '🥚', 'Quinoa bowl with egg', 'salad', false, '2 days', [['150 g cooked quinoa (50 g dry)', 180, 'Quinoa'], ['2 boiled eggs (about 110 g)', 156, 'Eggs'], ['100 g roasted vegetables', 50, 'Courgette, pepper, red onion']], 'Cook the quinoa and boil the eggs. Fill a box with quinoa, vegetables and halved eggs.'],
  ['burrito-bowl', '🌶️', 'Burrito bowl', 'salad', false, '2 days', [['120 g cooked brown rice (40 g dry)', 130, 'Brown rice'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['75 g black beans', 85, 'Black beans (can)'], ['50 g sweetcorn', 45, 'Sweetcorn (can)'], ['2 tbsp salsa', 20, 'Salsa']], 'Cook the rice, rinse the beans and corn. Fill a box. Salsa in a small pot.'],
  ['sweet-potato', '🍠', 'Sweet potato & black bean bowl', 'salad', false, '2 days', [['150 g roasted sweet potato', 130, 'Sweet potatoes'], ['100 g black beans', 115, 'Black beans (can)'], ['50 g sweetcorn', 45, 'Sweetcorn (can)'], ['30 g light feta', 60, 'Light feta'], ['2 tbsp salsa + 2 tbsp yoghurt', 50, ['Salsa', 'Low-fat yoghurt']]], 'Roast the sweet potato in cubes for 25 minutes at 200 °C. Fill a box with the rest.'],
  ['nicoise', '🥔', 'Niçoise salad', 'salad', false, '2 days', [['150 g boiled baby potatoes', 120, 'Baby potatoes'], ['100 g green beans', 30, 'Green beans'], ['Small can of tuna in water', 110, 'Tuna in water, small cans'], ['1 boiled egg (about 55 g)', 78, 'Eggs'], ['30 g olives', 40, 'Olives']], 'Boil potatoes, beans and egg ahead. Mix in a box, a splash of vinegar and mustard on top.'],
  ['potato-chicken', '🥗', 'Potato salad with chicken', 'salad', false, '2 days', [['200 g boiled baby potatoes', 160, 'Baby potatoes'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['100 g green beans', 30, 'Green beans'], ['30 g mustard-yoghurt dressing', 40, ['Low-fat yoghurt', 'Mustard']], ['1 boiled egg (about 55 g)', 78, 'Eggs']], 'Boil potatoes, beans and egg. Mix 2 tbsp yoghurt with 1 tsp mustard as a dressing.'],
  ['noodles', '🥜', 'Peanut noodle salad', 'salad', false, '2 days', [['150 g cooked wholewheat noodles', 200, 'Wholewheat noodles'], ['50 g edamame', 60, 'Frozen shelled edamame'], ['Cucumber and pepper strips', 35, ['Cucumber', 'Peppers']], ['1 tbsp peanut sauce', 70, 'Peanut sauce (satésaus)'], ['5 g sesame seeds', 30, 'Sesame seeds']], 'Cook the noodles, rinse cold. Mix with vegetables, edamame and the sauce.'],
  ['lentil-feta', '🫘', 'Lentil & feta salad', 'salad', true, '2 days', [['150 g lentils (can, drained)', 150, 'Lentils (can)'], ['30 g light feta', 60, 'Light feta'], ['Tomato, cucumber and pepper', 35, ['Cherry tomatoes', 'Cucumber', 'Peppers']], ['1 slice wholegrain bread (35 g)', 85, BREAD], ['20 g hummus on the bread', 55, 'Hummus'], ['Vinegar and mustard', 5, 'Mustard']], 'Rinse the lentils and mix with the vegetables, feta, vinegar and mustard. Bread with hummus on the side.'],
  // 🍲 Soup & warm
  ['lentil-pasta', '🍝', 'Pasta with lentil tomato sauce', 'warm', false, '3 days', [['150 g cooked wholegrain pasta (60 g dry)', 190, 'Wholegrain pasta'], ['200 g lentil tomato sauce', 150, null], ['10 g grated parmesan', 40, 'Parmesan']], 'Make the lentil tomato sauce (see the recipes, 4 portions). Freeze what you won\'t eat within 3 days.'],
  ['chili', '🌶️', 'Chili con carne with rice', 'warm', false, '3 days', [['300 g chili con carne', 280, null], ['100 g cooked brown rice', 110, 'Brown rice']], 'Make the chili (see the recipes, 4 portions). Freezes well.'],
  ['fried-rice', '🍳', 'Fried rice', 'warm', false, '2 days', [['150 g cooked brown rice (50 g dry)', 165, 'Brown rice'], ['1 egg (about 55 g)', 78, 'Eggs'], ['100 g frozen peas and carrots', 60, 'Frozen peas and carrots'], ['50 g grilled chicken pieces', 70, 'Grilled chicken pieces'], ['Soy sauce, ½ tsp oil', 30, 'Soy sauce']], 'Fry the cold rice with the vegetables and chicken, push aside, scramble the egg in and mix. Add soy sauce. Eat warm or cold.'],
  ['lentil-soup', '🍲', 'Red lentil soup & cheese sandwich', 'warm', false, '3 days', [['350 ml red lentil soup', 255, null], ['1 slice wholegrain bread (35 g)', 85, BREAD], ['1 slice 30+ cheese (20 g) on the bread', 55, '30+ cheese slices']], 'Make the soup (see the recipes, 4 portions). Take it in a thermos, or warm it at work.'],
  ['veg-soup', '🥣', 'Vegetable soup & cheese sandwich', 'warm', true, '3 days', [['400 ml vegetable soup', 100, ['Vegetable soup (fresh, chilled)']], ['2 slices wholegrain bread (70 g)', 170, BREAD], ['2 slices 30+ cheese (40 g)', 110, '30+ cheese slices']], 'Ready-made fresh soup from the chilled shelf, just warm it up. Cheese sandwich the evening before.'],
  ['quiche', '🥧', 'Crustless quiche & bread', 'baked', false, '3 days', [['¼ crustless veggie quiche', 280, null], ['1 slice wholegrain bread (35 g)', 85, BREAD], ['20 g light cream cheese on the bread', 30, 'Light cream cheese'], ['Side salad', 15, 'Lettuce']], 'Bake the quiche (see the recipes), cut into 4. Eat cold or warm.'],
  // Assemble or bake ahead, no pasta or rice: more like breakfast.
  ['veg-muffins', '🧁', 'Cheese & veg muffins', 'baked', false, '4 days', [['3 cheese & veg muffins', 340, null], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['1 mandarin', 35, 'Mandarins']], 'Bake the muffins on Sunday (see the recipes, 12 muffins). Keeps 4 days in the fridge, or freeze them and take out what you need the evening before.'],
  ['ham-cheese-muffins', '🧁', 'Ham, cheese & spinach muffins', 'baked', false, '4 days', [['3 ham, cheese & spinach muffins', 330, null], ['Cucumber sticks', 10, 'Cucumber'], ['1 mandarin', 35, 'Mandarins']], 'Bake the muffins on Sunday (see the recipes, 12 muffins). Keeps 4 days in the fridge, or freeze them.'],
  ['courgette-lunch', '🥒', 'Courgette slice & bread', 'baked', false, '4 days', [['1 piece courgette slice (⅙ tray)', 236, null], ['1 slice wholegrain bread (35 g)', 85, BREAD], ['20 g light cream cheese on the bread', 30, 'Light cream cheese'], ['Cherry tomatoes and cucumber', 20, ['Cherry tomatoes', 'Cucumber']], ['1 mandarin', 35, 'Mandarins']], 'Bake the courgette slice (see the recipes) and cut it into 6. Eat it cold, or warm it 1 minute.'],
  ['banana-bread-lunch', '🍞', 'Banana bread, cottage cheese & berries', 'baked', false, '4 days', [['1 slice healthier banana bread', 150, null], ['150 g cottage cheese', 150, 'Cottage cheese'], ['125 g raspberries', 45, 'Raspberries'], ['10 g almonds', 60, 'Almonds']], 'Bake the banana bread (see the recipes) and cut it into 10 slices. Freeze what you won\'t eat within 4 days. Cottage cheese and berries in their own tub.'],
  ['salmon-bagel', '🥯', 'Smoked salmon bagel', 'bread', true, '1 day', [['1 wholegrain bagel (85 g)', 230, 'Wholegrain bagels'], ['20 g light cream cheese', 30, 'Light cream cheese'], ['50 g smoked salmon', 90, 'Smoked salmon'], ['Cucumber and rocket', 10, ['Cucumber', 'Rocket']], ['1 mandarin', 35, 'Mandarins']], 'Cream cheese on both halves, salmon, cucumber and rocket in between. Make it the evening before and wrap it tightly.'],
  ['tosti', '🧀', 'Ham & cheese tosti', 'bread', false, '1 day', [['2 slices wholegrain bread (70 g)', 170, BREAD], ['1 slice 30+ cheese (20 g)', 55, '30+ cheese slices'], ['50 g lean ham', 55, 'Lean ham'], ['Tomato slices', 10, 'Tomatoes'], ['1 apple', 85, 'Apples']], 'Ham, cheese and tomato between the bread, 4 minutes in a tosti iron or sandwich press. Make it in the morning or the evening before; it\'s nice cold too, or warm it at work.'],
  ['krentenbol-lunch', '🍞', 'Krentenbol with cheese & an egg', 'bread', true, '1 day', [['1 krentenbol with 1 slice 30+ cheese (20 g)', 215, ['Krentenbollen', '30+ cheese slices']], ['1 boiled egg (about 55 g)', 78, 'Ready-boiled eggs'], ['Cucumber and cherry tomatoes', 20, ['Cucumber', 'Cherry tomatoes']], ['1 apple', 85, 'Apples']], 'Cut the krentenbol open and put the cheese in. Egg, vegetables and apple in the box.'],
  ['smorrebrod', '🐟', 'Open rye sandwiches with egg & salmon', 'bread', true, '1 day', [['2 slices rye bread (80 g)', 180, 'Rye bread (roggebrood)'], ['20 g light cream cheese on the bread', 30, 'Light cream cheese'], ['1 boiled egg (about 55 g), sliced', 78, 'Ready-boiled eggs'], ['40 g smoked salmon', 72, 'Smoked salmon'], ['Cucumber and cress', 5, ['Cucumber', 'Cress']], ['1 mandarin', 35, 'Mandarins']], 'Cream cheese on the rye, then egg on one slice and salmon on the other, cucumber and cress on top. Pack them flat, side by side.'],
  ['bento', '🍱', 'Lunch bento box', 'box', true, '2 days', [['25 g wholegrain crackers', 110, 'Wholegrain crackers'], ['30 g 30+ cheese, in cubes', 100, '30+ cheese'], ['40 g lean ham', 45, 'Lean ham'], ['Cherry tomatoes and cucumber', 20, ['Cherry tomatoes', 'Cucumber']], ['1 apple', 85, 'Apples'], ['10 g almonds', 60, 'Almonds']], 'Fill a box with compartments: crackers, cheese cubes, rolled-up ham, vegetables, the apple and almonds. Keep the crackers apart so they stay crisp.'],
  ['dip-box', '🫛', 'Hummus dip box', 'box', true, '2 days', [['60 g hummus', 150, 'Hummus'], ['1 wholegrain pita (55 g), in strips', 140, 'Wholegrain pitas'], ['Pepper, cucumber and sugar snaps', 40, ['Peppers', 'Cucumber', 'Sugar snaps']], ['1 boiled egg (about 55 g)', 78, 'Ready-boiled eggs']], 'Hummus in a small tub, pita strips and vegetable sticks around it to dip, and the egg.'],
].filter(x => !RB_REPLACES.has(x[0])).concat(RB_LUNCH).map(x => MP_MEAL(...x));
const MP_DINNER = RB_DINNER.map(x => MP_DIN(...x));
// Freezes well: made on Sunday, these can go in the freezer and come out the evening before.
const SB_FREEZE = ['veg-muffins', 'ham-cheese-muffins', 'courgette-lunch', 'banana-bread-lunch', 'courgette-slice', 'choc-banana-oats', 'oat-slice', 'greek-couscous', 'teriyaki-bowl', 'thai-noodle-soup', 'cheese-sw', 'pbj-sw', 'appelstroop-sw', 'egg-muffins', 'burrito', 'frittata', 'baked-oats', 'pancakes', 'oat-muffins', 'banana-bread', 'skyr-muffins', 'lentil-pasta', 'chili', 'fried-rice', 'lentil-soup', 'quiche'];
for (const m of [...MP_BREAKFAST, ...MP_LUNCH]) m.frz = SB_FREEZE.includes(m.id);
// Link the homemade parts of breakfasts and lunches to their recipe.
{ const link = { '2 egg muffins': 'eggmuf', '2 baked oat muffins': 'oatmuf', '2 slices healthier banana bread': 'bnbread', '2 skyr protein muffins': 'skymuf', '¼ veggie frittata': 'frit',
    '200 g lentil tomato sauce': 'lsauce', '300 g chili con carne': 'chili', '350 ml red lentil soup': 'lsoup', '¼ crustless veggie quiche': 'quiche',
    '1 slice cheesy veg frittata': 'frit', '3 cheese & veg muffins': 'vegmuf', '3 ham, cheese & spinach muffins': 'hcmuf', '1 slice healthier banana bread': 'bnbread', '1 piece breakfast oat slice (⅕ tray)': 'oatslice', '1 piece courgette slice (⅙ tray)': 'zucslice', '15 g teriyaki sauce': 'teriyaki' };
  for (const m of [...MP_BREAKFAST, ...MP_LUNCH]) for (const x of m.parts) if (link[x.t]) { x.r = link[x.t]; x.buy = []; } }

/* ---------- Products to add or exchange ---------- */
// [group, text, kcal, shopping name]. Groups match the snack box parts.
const SB_LIB = [
  ...[['High-protein pudding (200 g)', 150, 'High-protein pudding'], ['High-protein yoghurt cup', 140, 'High-protein yoghurt cups'], ['Skyr cup (150 g)', 95, 'Skyr cups'], ['100 g skyr', 63, 'Skyr'],
    ['150 g low-fat quark', 85, 'Low-fat quark (magere kwark)'], ['100 g cottage cheese', 95, 'Cottage cheese'], ['Cottage cheese (200 g tub)', 190, 'Cottage cheese 200 g'], ['1 boiled egg (about 55 g)', 78, 'Ready-boiled eggs'],
    ['2 boiled eggs (about 110 g)', 156, 'Ready-boiled eggs'], ['1 slice 30+ cheese (20 g)', 55, '30+ cheese slices'], ['50 g lean ham', 55, 'Lean ham'], ['50 g turkey breast slices', 50, 'Turkey breast slices'],
    ['50 g chicken breast slices (kipfilet)', 55, 'Chicken breast slices (kipfilet)'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['Small can of tuna in water', 110, 'Tuna in water, small cans'],
    ['50 g smoked salmon', 90, 'Smoked salmon'], ['50 g light mozzarella balls', 85, 'Mozzarella light mini balls'], ['30 g light feta', 60, 'Light feta'], ['Babybel Light', 40, 'Babybel Light'],
    ['Beef jerky (25 g)', 75, 'Beef jerky'], ['100 g edamame (thawed)', 125, 'Frozen shelled edamame'], ['High-protein drink (250 ml)', 165, 'High-protein drink'], ['Protein bar', 200, 'Protein bars'],
    ['200 ml milk', 92, 'Milk']].map(x => ['p', ...x]),
  ...[['1 apple', 85, 'Apples'], ['1 pear', 90, 'Pears'], ['1 mandarin', 35, 'Mandarins'], ['2 mandarins', 70, 'Mandarins'], ['1 banana', 105, 'Bananas'], ['1 kiwi', 45, 'Kiwis'], ['2 kiwis', 90, 'Kiwis'],
    ['1 orange', 60, 'Oranges'], ['2 plums', 60, 'Plums'], ['100 g grapes', 70, 'Grapes'], ['125 g blueberries', 70, 'Blueberries'], ['125 g raspberries', 45, 'Raspberries'], ['100 g frozen berries', 50, 'Frozen berries'],
    ['100 g snack cucumbers', 30, 'Snack cucumbers'], ['100 g snack peppers', 30, 'Snack peppers'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['100 g sugar snaps', 45, 'Sugar snap peas'], ['100 g radishes', 15, 'Radishes'],
    ['1 slice wholegrain bread (volkoren, 35 g)', 85, BREAD], ['1 slice rye bread (40 g)', 80, 'Rye bread (roggebrood)'], ['1 Wasa (knäckebröd, 10 g)', 35, WASA], ['2 Wasa (knäckebröd, 20 g)', 70, WASA], ['1 krentenbol (60 g)', 165, 'Krentenbollen'],
    ['1 wholegrain wrap (60 g)', 180, 'Wholegrain wraps'], ['2 dried figs', 90, 'Dried figs'], ['3 dates', 70, 'Dates'], ['3 prunes', 70, 'Prunes'], ['30 g oats', 113, 'Oats']].map(x => ['f', ...x]),
  ...[['2 Tiny Tony\'s (mini Tony\'s Chocolonely bars)', 95, 'Tony\'s Chocolonely Tiny Tony\'s'], ['15 g dark chocolate', 80, 'Dark chocolate 70%'], ['20 g dark chocolate', 110, 'Dark chocolate 70%'], ['1 stroopwafel', 130, 'Stroopwafels'],
    ['30 g liquorice (drop)', 100, 'Liquorice (drop)'], ['15 g pretzels', 60, 'Pretzels'], ['25 g pretzels', 95, 'Pretzels'], ['KitKat 2-finger', 105, 'KitKat 2-finger'], ['Mini chocolate bar (fun size)', 90, 'Mini chocolate bars'],
    ['25 g oven-baked crisps', 110, 'Oven-baked crisps'], ['20 g salted pistachios', 115, 'Salted pistachios'], ['20 g salted cashews', 120, 'Salted cashews'], ['1 slice ontbijtkoek (25 g)', 80, 'Ontbijtkoek'],
    ['Rice cake with milk chocolate (chocolade rijstwafel)', 85, 'Chocolate rice cakes (chocolade rijstwafels)'], ['2 Lotus biscuits', 75, 'Lotus Biscoff'], ['Mini bag of sweets', 70, 'Mini bags of sweets'],
    ['20 g salted sticks (zoute stengels)', 75, 'Salted sticks (zoute stengels)'], ['25 g Japanese mix (Japanse mix)', 120, 'Japanese mix (Japanse mix)'], ['20 g coated peanuts (borrelnootjes)', 105, 'Coated peanuts (borrelnootjes)'],
    ['4 TUC crackers', 95, 'TUC crackers'], ['50 g olives', 70, 'Olives'], ['Seaweed snack', 25, 'Seaweed snack']].map(x => ['s', ...x]),
  ...[['15 g jam', 35, 'Jam'], ['15 g reduced-sugar jam', 20, 'Reduced-sugar jam'], ['1 tsp honey', 21, 'Honey'], ['1 tsp apple syrup (appelstroop)', 25, 'Appelstroop'], ['15 g peanut butter', 90, 'Peanut butter'],
    ['20 g light cream cheese', 30, 'Light cream cheese'], ['30 g hummus', 80, 'Hummus'], ['1 tsp pesto', 30, 'Pesto'], ['10 g chocolate sprinkles (hagelslag)', 40, 'Hagelslag'], ['Thin layer of halvarine (5 g)', 15, 'Halvarine'],
    ['15 g light mayonnaise', 45, 'Light mayonnaise'], ['A little mustard', 5, 'Mustard'], ['15 g granola', 65, 'Granola'], ['10 g chopped nuts', 60, 'Chopped nuts'], ['10 g chia seeds', 50, 'Chia seeds'],
    ['1 tsp cocoa powder', 10, 'Cocoa powder'], ['1 tbsp sweet chilli sauce', 30, 'Sweet chilli sauce']].map(x => ['t', ...x]),
].map(([g, t, kcal, buy]) => ({ g, t, kcal, buy: [buy] }));

/* ---------- The three kinds ---------- */
const SB_ROLE = { p: ['🥚', 'Protein'], f: ['🍎', 'Fibre: fruit, veg & grains'], s: ['🍫', 'Soul: sweet or salty'], t: ['➕', 'Toppings & spreads'] };
const SB_SNACKS = ['morning', 'afternoon', 'evening'];
const SB_KINDS = {
  breakfast: { ico: '🍳', l: 'Breakfast', list: MP_BREAKFAST, what: 'breakfast', lo: 360, hi: 440, cats: [['bread', '🍞 Bread'], ['yog', '🥣 Yoghurt & oats'], ['eggs', '🥚 Eggs'], ['baked', '🧁 Baked ahead']] },
  lunch:     { ico: '🥗', l: 'Lunch', list: MP_LUNCH, what: 'lunch', lo: 360, hi: 440, cats: [['bread', '🥪 Bread'], ['wrap', '🌯 Wraps'], ['box', '🍱 Lunch boxes'], ['baked', '🧁 Baked ahead'], ['salad', '🥗 Salads'], ['warm', '🍲 Soup']] },
  snack:     { ico: '🧺', l: 'Snack box', list: SB_BOXES, what: 'snack box', lo: 300, hi: 400, cats: [['sweet', '🍫 Sweet'], ['salty', '🧂 Salty'], ['home', '🧁 Homemade']] },
  dinner:    { ico: '🍽️', l: 'Dinner', get list() { return sbMine().length ? MP_DINNER.concat(sbMine()) : MP_DINNER; }, get cats() { return sbMine().length ? [...SB_DIN_CATS, ['mine', '⭐ My meals']] : SB_DIN_CATS; }, what: 'dinner', lo: 400, hi: 550, cats0: [['pasta', '🍝 Pasta'], ['rice', '🍚 Rice & noodles'], ['potato', '🥔 Potatoes'], ['wrap', '🌮 Wraps & tacos'], ['bake', '🍲 Stews & bakes'], ['plate', '🥩 Meat & fish']] },
};
// Options that were renamed or replaced keep working in plans made before.
const SB_RENAMED = { 'oats-berry': 'por-berry', 'oats-pb': 'por-pb', 'oats-choc': 'por-choc', 'oats-apple': 'por-apple', 'oats-carrot': 'por-carrot', bircher: 'por-apple', 'skyr-popcorn': 'skyr-crisps', 'skyr-oats': 'skyr-muffin' };
const SB_DIN_CATS = SB_KINDS.dinner.cats0;
const SB_KIND_IDS = Object.keys(SB_KINDS);
// Your own meals from ingredients are dinner options too (per serving; the shopping is the whole recipe).
function sbMine() {
  if (typeof state === 'undefined' || !state || !Array.isArray(state.dishes)) return [];
  return memo('sb-mine', () => state.dishes.filter(d => d.rec && (d.rec.ing || []).length).map(d => { const sv = Math.max(1, d.rec.serv || 1);
    const parts = d.rec.ing.map(i => ({ role: null, t: itemLabel(i) + (sv > 1 ? ` (${sv === 2 ? 'half' : '1/' + sv})` : ''), kcal: Math.round(itemKcal(i) / sv), buy: [], r: null }));
    return { id: 'my-' + d.id, e: '🍳', n: d.name, cat: 'mine', nc: false, keeps: '2 days', how: '', parts, kcal: parts.reduce((a, x) => a + x.kcal, 0), wp: false, home: true, frz: false, min: 30, shop: d.rec.ing.map(itemLabel), src: null, serves: sv, mine: true }; }));
}
const sbBase = (kind, id) => (SB_KINDS[kind] ? SB_KINDS[kind].list.find(b => b.id === id) : null) || null;
// With your changes: "always" changes live in state.sb.custom, "only this day" in state.sb.dayEdit.
const sbWith = (b, parts, edited) => ({ ...b, parts, kcal: parts.reduce((a, x) => a + (x.kcal || 0), 0), edited });
function sbItem(kind, id) {
  const b = sbBase(kind, id); if (!b) return null;
  const c = typeof state !== 'undefined' && state.sb && state.sb.custom && state.sb.custom[kind] && state.sb.custom[kind][id];
  return c ? sbWith(b, c, 'always') : b;
}
const sbBox = id => sbItem('snack', id);

/* ---------- Data ---------- */
// state.sb = { plan: { breakfast|lunch|snack: { 'YYYY-MM-DD': id } }, packed: { 'kind:key': true }, eaten: { 'kind:key': [slots it filled] },
//   custom: { kind: { id: [parts] } }, dayEdit: { 'kind:key': { id, parts } } }
function sbCleanParts(a) {
  return (Array.isArray(a) ? a : []).slice(0, 12).map(x => { if (!isObj(x)) return null; const t = str(x.t, 80); if (!t) return null;
    return { role: ['p', 'f', 's', 't'].includes(x.role) ? x.role : 'f', t, kcal: clampInt(x.kcal, 0, 2000) || 0, buy: (Array.isArray(x.buy) ? x.buy : []).map(y => str(y, 60)).filter(Boolean).slice(0, 4), r: SB_R[x.r] ? x.r : null }; }).filter(Boolean);
}
function sbClean(s) {
  s = isObj(s) ? s : {}; const per = () => Object.fromEntries(SB_KIND_IDS.map(k => [k, {}]));
  const o = { plan: per(), packed: {}, eaten: {}, custom: per(), dayEdit: {}, set: { eve: '19:00', style: 'freeze' }, wkStyle: {}, thawed: {}, like: {}, never: [...SB_NEVER_START],
    batch: {}, fromFrz: {}, stock: {}, removed: {} };
  const st = isObj(s.set) ? s.set : {}; if (isHM(st.eve)) o.set.eve = st.eve; if (['freeze', 'wed'].includes(st.style)) o.set.style = st.style;
  if (Array.isArray(s.never)) o.never = s.never.map(w => str(w, 30).toLowerCase()).filter(Boolean).slice(0, 60);
  const old = keyOf(addDays(today(), -120)), ok = k => /^\d{4}-\d{2}-\d{2}$/.test(k) && k >= old, kk = x => { const [a, b] = String(x).split(':'); return SB_KINDS[a] && ok(b || ''); };
  const plan = isObj(s.plan) ? s.plan : {};
  const mine = v => typeof v === 'string' && /^my-[\w-]{1,40}$/.test(v); // your own meals: known only once your foods are loaded
  const id = (kind, v) => mine(v) ? v : sbBase(kind, v) ? v : sbBase(kind, SB_RENAMED[v]) ? SB_RENAMED[v] : null;
  for (const kind of SB_KIND_IDS) for (const [k, v] of Object.entries(isObj(plan[kind]) ? plan[kind] : {})) if (ok(k) && id(kind, v)) o.plan[kind][k] = id(kind, v);
  const cu = isObj(s.custom) ? s.custom : {};
  for (const kind of SB_KIND_IDS) for (const [v, p] of Object.entries(isObj(cu[kind]) ? cu[kind] : {})) { const ps = sbCleanParts(p); if ((mine(v) || sbBase(kind, v)) && ps.length) o.custom[kind][v] = ps; }
  for (const [k, v] of Object.entries(isObj(s.dayEdit) ? s.dayEdit : {})) { const ps = isObj(v) ? sbCleanParts(v.parts) : []; if (kk(k) && ps.length && (mine(v.id) || sbBase(k.split(':')[0], v.id))) o.dayEdit[k] = { id: v.id, parts: ps }; }
  for (const [k, v] of Object.entries(isObj(s.packed) ? s.packed : {})) if (kk(k) && v === true) o.packed[k] = true;
  for (const [k, v] of Object.entries(isObj(s.thawed) ? s.thawed : {})) if (kk(k) && v === true) o.thawed[k] = true;
  for (const [k, v] of Object.entries(isObj(s.wkStyle) ? s.wkStyle : {})) if (ok(k) && ['freeze', 'wed'].includes(v)) o.wkStyle[k] = v;
  for (const [k, v] of Object.entries(isObj(s.like) ? s.like : {})) { const [a, b] = k.split(':'); if (SB_KINDS[a] && (mine(b) || sbBase(a, b)) && (v === 1 || v === -1)) o.like[k] = v; }
  for (const [k, v] of Object.entries(isObj(s.removed) ? s.removed : {})) { const [a, b] = k.split(':'); if (SB_KINDS[a] && (mine(b) || sbBase(a, b)) && v === true) o.removed[k] = true; }
  if (s.tidy !== 1) for (const id of SB_LUNCH_COOKED) o.removed['lunch:' + id] = true;
  o.tidy = 1;
  // Dinner: 2 batches on a day (the second for the freezer), days eaten from the freezer, and what's in the freezer.
  for (const [k, v] of Object.entries(isObj(s.batch) ? s.batch : {})) if (ok(k) && v === 2) o.batch[k] = 2;
  for (const [k, v] of Object.entries(isObj(s.fromFrz) ? s.fromFrz : {})) if (ok(k) && v === true) o.fromFrz[k] = true;
  for (const [id, n] of Object.entries(isObj(s.stock) ? s.stock : {})) { const c = clampInt(n, 0, 20); if ((mine(id) || sbBase('dinner', id)) && c) o.stock[id] = c; }
  for (const [k, v] of Object.entries(isObj(s.eaten) ? s.eaten : {})) if (kk(k) && Array.isArray(v)) o.eaten[k] = v.filter(x => SLOT_IDS.includes(x)).slice(0, 3);
  return o;
}
// Once: version 100 could drop what you planned with your own meals when Rhythm started. It kept a full copy of
// your data then ("rhythm.v1.unreadable-…"). Put back from it what is about your own meals and isn't set now.
function sbRestoreMine() {
  const MARK = STORE + '.restored-mine'; let keys = [];
  try { if (localStorage.getItem(MARK)) return 0; keys = Object.keys(localStorage).filter(x => x.startsWith(STORE + '.unreadable-')).sort(); } catch (_) { return 0; }
  if (!keys.length) return 0;
  const S = sb(), my = v => typeof v === 'string' && /^my-/.test(v) && !!sbBase('dinner', v); let n = 0, any = false;
  for (const key of keys) {
    let o = null; try { o = JSON.parse(localStorage.getItem(key)); } catch (_) {} const c = o && isObj(o.sb) ? sbClean(o.sb) : null; if (!c) continue;
    for (const [k, v] of Object.entries(c.plan.dinner)) if (my(v) && !S.plan.dinner[k] && !S.fromFrz[k]) { S.plan.dinner[k] = v; n++; if (c.batch[k]) S.batch[k] = c.batch[k]; }
    for (const [v, ps] of Object.entries(c.custom.dinner)) if (my(v) && !S.custom.dinner[v]) { S.custom.dinner[v] = ps; any = true; }
    for (const [k, v] of Object.entries(c.dayEdit)) if (my(v.id) && !S.dayEdit[k] && S.plan.dinner[k.split(':')[1]] === v.id) { S.dayEdit[k] = v; any = true; }
    for (const f of ['like', 'removed']) for (const [k, v] of Object.entries(c[f])) if (my(k.split(':')[1]) && !(k in S[f])) { S[f][k] = v; any = true; }
    for (const [id, x] of Object.entries(c.stock)) if (my(id) && !S.stock[id]) { S.stock[id] = x; any = true; }
  }
  if (n || any) { if (!save()) return 0; toast(n ? `🍽️ Put back ${plural(n, 'dinner')} you planned with your own meals` : '🍽️ Put back what you set for your own meals'); }
  try { localStorage.setItem(MARK, '1'); } catch (_) {}
  return n;
}
const SB_NEVER_START = ['popcorn', 'raisins', 'pomegranate', 'celery', 'persimmon'];
const sb = () => { if (!state.sb) state.sb = sbClean({}); const S = state.sb; S.plan = S.plan || {}; S.custom = S.custom || {}; for (const k of SB_KIND_IDS) { S.plan[k] = S.plan[k] || {}; S.custom[k] = S.custom[k] || {}; } S.dayEdit = S.dayEdit || {};
  for (const k of ['batch', 'fromFrz', 'stock', 'removed']) S[k] = S[k] || {};
  S.set = S.set || { eve: '19:00', style: 'freeze' }; S.wkStyle = S.wkStyle || {}; S.thawed = S.thawed || {}; S.like = S.like || {}; if (!Array.isArray(S.never)) S.never = [...SB_NEVER_START]; return S; };
/* ---------- What you like: 👍 / 👎 and a never-suggest list ---------- */
const sbLike = (kind, id) => sb().like[kind + ':' + id] || 0;
// A never-word matches whole words in an option's parts, but not "without raisins" or "no raisins".
function sbBlockedText(t) { const txt = String(t).toLowerCase().replace(/\b(without|no)\s+\w+/g, ''); return sb().never.find(w => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/s$/, '')}s?\\b`).test(txt)) || null; }
const sbBlocked = b => b.parts.map(x => sbBlockedText(x.t)).find(Boolean) || null;
// Options worth suggesting: not 👎, nothing from the never list.
const SB_LUNCH_COOKED = ['pasta-chicken', 'pasta-mozza', 'couscous-feta', 'couscous-chicken', 'quinoa-egg', 'burrito-bowl', 'sweet-potato', 'nicoise', 'potato-chicken', 'noodles',
  'lentil-pasta', 'chili', 'fried-rice', 'lentil-soup', 'greek-couscous', 'sweet-chilli-bowl', 'tuna-rice-bowl', 'teriyaki-bowl', 'thai-noodle-soup', 'dill-salmon-pasta'];
const sbRemoved = (kind, id) => !!sb().removed[kind + ':' + id];
const sbOkToSuggest = (kind, b) => sbLike(kind, b.id) !== -1 && !sbBlocked(b) && !sbRemoved(kind, b.id);
// Dinner from the freezer: how many family meals of it are in there, minus the ones already planned to come out.
const sbStock = id => sb().stock[id] || 0;
const sbStockFree = (id, except) => sbStock(id) - Object.keys(sb().fromFrz).filter(k => k !== except && k >= keyOf(today()) && sb().plan.dinner[k] === id && !sb().thawed['dinner:' + k]).length;
// What is planned on a day, with that day's own change if there is one.
function sbOf(kind, k) {
  const id = sb().plan[kind][k], b = sbItem(kind, id); if (!b) return null;
  const e = sb().dayEdit[kind + ':' + k]; return e && e.id === id ? sbWith(b, e.parts, 'day') : b;
}
const sbDayBox = k => sbOf('snack', k);
// Weeks here run Sunday to Saturday: prep on Sunday, and "the whole week" runs to Saturday.
const sbSunday = d => addDays(d, -d.getDay());
const sbWeekDays = () => { const s = ui.sbWeek || sbSunday(today()); return Array.from({ length: 7 }, (_, i) => addDays(s, i)); };
const sbUntilSat = k => { const d = parseKey(k); return Array.from({ length: 7 - d.getDay() }, (_, i) => keyOf(addDays(d, i))); };
// The meal slots a plan fills: breakfast, lunch, or every snack slot that is switched on (the afternoon one if none are).
function sbSlots(kind) {
  if (kind !== 'snack') return [kind];
  const on = state.settings.meals.filter(m => m.on && SB_SNACKS.includes(m.id)).map(m => m.id); return on.length ? on : ['afternoon'];
}
function sbEaten(kind, k) { const e = sb().eaten[kind + ':' + k]; if (!e || !e.length) return false; const d = state.days[k] || {}; return e.some(s => d.meals && d.meals[s]); }

function sbEat(kind, k) {
  const b = sbOf(kind, k), K = SB_KINDS[kind]; if (!b) return;
  const d = dayOf(k, true); d.meals = d.meals || {};
  const open = sbSlots(kind).filter(s => !d.meals[s]); if (!open.length) { toast(kind === 'snack' ? 'Your snack moments for this day are already logged.' : `${K.l} is already logged for this day.`); return; }
  const at = k === keyOf(today()) ? nowHM() : null;
  open.forEach((s, i) => { d.meals[s] = { id: uid(), at: at || mealDef(s).time, items: i === 0 ? b.parts.map(x => ({ name: x.t, kcal: x.kcal })) : [], hb: null, fa: null, moods: [],
    note: i === 0 ? `${K.ico} ${b.n}` : `${K.ico} Covered by the snack box (${b.n})`, ...(i > 0 ? { quick: true } : {}) }; });
  sb().eaten[kind + ':' + k] = open; save(); render();
  toast(`${b.e} ${b.n} eaten.${kind === 'snack' ? (open.length > 1 ? ` That covers all ${open.length} snack moments.` : ' Snack moment done.') : ''}`, { label: 'Undo', fn: () => sbUneat(kind, k) });
}
function sbUneat(kind, k) { const d = state.days[k], key = kind + ':' + k, e = sb().eaten[key] || []; if (d && d.meals) e.forEach(s => delete d.meals[s]); delete sb().eaten[key]; cleanDay(k); save(); render(); }

function sbPick(kind, id, keys) {
  const P = sb().plan[kind], was = keys.map(k => [k, P[k]]);
  for (const k of keys) { if (P[k] !== id && kind === 'dinner') { delete sb().fromFrz[k]; delete sb().batch[k]; } if (id) P[k] = id; else delete P[k]; } save(); render();
  const b = sbItem(kind, id), undo = { label: 'Undo', fn: () => { const Q = sb().plan[kind]; was.forEach(([k, v]) => { if (v) Q[k] = v; else delete Q[k]; }); save(); render(); } };
  toast(b ? `${b.e} ${b.n}: ${keys.length > 1 ? `${sbDayName(keys[0])} to ${sbDayName(keys[keys.length - 1])}` : sbDayName(keys[0])}` : 'Removed', undo);
}
const sbDayName = k => k === keyOf(today()) ? 'today' : k === keyOf(addDays(today(), 1)) ? 'tomorrow' : dfmt(parseKey(k), { weekday: 'long' });
const sbCap = s => s.replace(/^./, c => c.toUpperCase());

// What the plans of these days need from the shop: store items counted, recipes as ingredients.
function sbShopNeed(keys) {
  const need = new Map(), add = (t, n = 1) => need.set(t, (need.get(t) || 0) + n), recipes = new Set();
  const din = new Map();
  for (const kind of SB_KIND_IDS) for (const k of keys) { const b = sbOf(kind, k); if (!b) continue;
    // Dinner: the shopping for 4, twice for 2 batches; nothing when it comes from the freezer.
    if (kind === 'dinner') { if (!sb().fromFrz[k]) for (const t of b.shop) din.set(t, (din.get(t) || 0) + (sb().batch[k] === 2 && b.frz ? 2 : 1)); continue; }
    for (const x of b.parts) { if (x.r) recipes.add(x.r); else (x.buy || []).forEach(t => add(t)); } }
  for (const r of recipes) SB_R[r].ing.forEach(t => need.has(t) ? 0 : need.set(t, 0));
  // Fresh items counted once per day they're used; staples like oats or milk just once.
  const once = /oats|milk|honey|granola|peanut butter|chia|raisins|walnuts|almonds|seeds|pesto|salsa|soy|mayonnaise|mustard|olive|cream cheese|hummus|feta|skyr$|quark|rice|pasta|couscous|quinoa|noodles|bread|wraps|pita|spinach|lettuce|rocket|cress|cucumber|tomatoes|peppers|carrots|corn|beans|lentils|chickpeas|frozen|parmesan|yoghurt|tzatziki|cocoa|lemons|onion|pickles|sauce/i;
  return { list: [...need.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([t, n]) => (n > 1 && !once.test(t) ? `${n}× ` : '') + t)
    .concat([...din.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([t, n]) => `🍽️ ${t}${n > 1 ? ` (×${n})` : ''}`)), recipes: [...recipes] };
}

/* ---------- Views ---------- */
const sbParts = b => `<ul class="sb-parts">${b.parts.map(x => `<li>${x.role ? `<span title="${SB_ROLE[x.role][1]}">${SB_ROLE[x.role][0]}</span>` : '<span>·</span>'}${esc(x.t)}${x.r ? ` <button class="sb-rec" data-act="sb-rec" data-v="${x.r}">recipe</button>` : ''}<small>${x.kcal || ''}</small></li>`).join('')}</ul>`;
const sbTags = (kind, b) => kind === 'dinner' ? `<span class="sb-kc">≈ ${b.kcal} kcal your portion</span><span class="sb-tag">🍽️ cooks for 4</span><span class="sb-tag soft">⏱ ${b.min} min</span>${b.frz ? '<span class="sb-tag">🧊 freezes well</span>' : ''}${sbStock(b.id) ? `<span class="sb-tag home">🧊 ${sbStock(b.id)}× in your freezer</span>` : ''}${b.edited === 'always' ? '<span class="sb-tag home">✏️ your version</span>' : ''}` : `<span class="sb-kc">≈ ${b.kcal} kcal</span>${b.edited === 'always' ? '<span class="sb-tag home">✏️ your version</span>' : ''}${b.nc && kind !== 'snack' ? '<span class="sb-tag">no cooking</span>' : ''}${kind === 'snack' ? (b.wp ? '<span class="sb-tag">keeps a week</span>' : '<span class="sb-tag soft">2–4 days</span>') + (b.home ? '<span class="sb-tag home">homemade</span>' : '') : `<span class="sb-tag">keeps ${esc(b.keeps)}</span>`}`;

// What's planned today: on the Food page and the Meal prep tab.
// Was this meal moment eaten from the plan? Then it shows by its name (cover: a later snack moment the box covered).
function sbAteFrom(k, slot) {
  for (const kind of SB_KIND_IDS) { const sl = sb().eaten[kind + ':' + k]; if (!sl || !sl.includes(slot)) continue;
    const d = state.days[k] || {}; if (!(d.meals && d.meals[slot])) continue; const b = sbOf(kind, k); if (!b) continue;
    return { kind, b, cover: sl.indexOf(slot) > 0 }; }
  return null;
}
// The prepped meal for one meal moment of a day (for the snack box: the first snack moment still open).
function sbPrepFor(k, slot, d) {
  for (const kind of SB_KIND_IDS) { const b = sbOf(kind, k); if (!b || sbEaten(kind, k)) continue;
    const sl = sbSlots(kind); if (!sl.includes(slot)) continue;
    if (kind === 'snack' && sl.find(s => !(d.meals && d.meals[s])) !== slot) continue;
    return { kind, b }; }
  return null;
}
function sbTodayCard(k = keyOf(ui.date || today())) {
  const isT = k === keyOf(today()), rows = SB_KIND_IDS.map(kind => [kind, sbOf(kind, k)]).filter(([, b]) => b);
  if (!rows.length) { if (!isT || !SB_KIND_IDS.some(kind => Object.keys(sb().plan[kind]).length)) return ''; return `<section class="card sb-today"><h2>🗓️ Meal prep</h2><p class="muted" style="margin:0 0 8px">Nothing planned for today.</p><button class="btn sm" data-act="sb-go">Plan meals</button></section>`; }
  const when = isT ? 'Today' : sbCap(dfmt(parseKey(k), { weekday: 'long' }));
  return `<section class="card sb-today"><h2>🗓️ ${esc(when)}'s prepped food</h2>${rows.map(([kind, b]) => { const K = SB_KINDS[kind], ate = sbEaten(kind, k), n = sbSlots(kind).length;
    return `<div class="sb-row ${ate ? 'done' : ''}" data-kind="${kind}"><h3><span>${K.ico}</span>${esc(K.l)}: ${b.e} ${esc(b.n)} <small>≈ ${b.kcal} kcal${b.edited === 'day' ? ' · ✏️ changed for this day' : b.edited ? ' · ✏️ your version' : ''}</small></h3>${sbParts(b)}
      ${kind === 'dinner' && !ate && k >= keyOf(today()) ? sbDinnerOpts(k) : ''}
      ${kind === 'snack' && !ate ? `<p class="muted sb-note">One box covers all ${n > 1 ? `${n} snack moments` : 'snack moments'} of the day. Eat it in parts, whenever suits you.</p>` : ''}
      <div class="btn-row">${ate ? `<span class="sb-ok">✓ Eaten</span><button class="btn sm soft" data-act="sb-uneat" data-kind="${kind}" data-k="${k}">Undo</button><small class="muted">Again?</small>${sbLikeBtns(kind, b.id)}` : `<button class="btn primary sm" data-act="sb-eat" data-kind="${kind}" data-k="${k}">✓ Eaten</button><button class="btn sm" data-act="sb-edit" data-kind="${kind}" data-v="${b.id}" data-k="${k}">✏️ Change</button>`}</div></div>`; }).join('')}
    <div class="btn-row"><button class="btn sm soft" data-act="sb-go">🗓️ Meal prep</button></div></section>`;
}

// Dinner on a day: cook 1 or 2 batches (the second goes in the freezer), or take it from the freezer.
function sbDinnerOpts(k) {
  const S = sb(), b = sbOf('dinner', k); if (!b) return '';
  const fromF = !!S.fromFrz[k], free = sbStockFree(b.id, k), two = S.batch[k] === 2;
  if (fromF) return `<div class="sb-dopts"><button class="chip on" data-act="sb-frz" data-k="${k}" aria-pressed="true">🧊 From the freezer</button><small class="muted">Out of the freezer the evening before; no cooking, no shopping.</small></div>`;
  return `<div class="sb-dopts" role="group" aria-label="Batches">${b.frz ? `<button class="chip ${two ? '' : 'on'}" data-act="sb-batch" data-k="${k}" data-v="1" aria-pressed="${!two}">🍲 1 batch (4)</button><button class="chip ${two ? 'on' : ''}" data-act="sb-batch" data-k="${k}" data-v="2" aria-pressed="${two}">🍲🍲 2 batches (4 + 4 for the freezer)</button>` : '<small class="muted">Cooked fresh for 4 (doesn\'t freeze well).</small>'}${free > 0 ? `<button class="chip" data-act="sb-frz" data-k="${k}" aria-pressed="false">🧊 Take it from the freezer (${free})</button>` : ''}</div>`;
}
// The chosen day under the week: one row per meal kind; tap a row for its contents and buttons.
function sbDayMeals(k) {
  const tk = keyOf(today()), S = sb(); ui.sbDayOpen = ui.sbDayOpen || {};
  const tot = SB_KIND_IDS.reduce((a, kd) => { const b = sbOf(kd, k); return a + (b ? b.kcal : 0); }, 0);
  return `<div class="sb-dl"><h3>${esc(sbCap(dfmt(parseKey(k), { weekday: 'long', day: 'numeric', month: 'short' })))}${k === tk ? ' · today' : ''}${tot ? ` <small>≈ ${tot} kcal</small>` : ''}</h3>
    <ul class="sb-dlist">${SB_KIND_IDS.map(kd => { const K = SB_KINDS[kd], b = sbOf(kd, k), ate = sbEaten(kd, k), open = !!ui.sbDayOpen[kd + ':' + k];
      if (!b) return `<li class="sb-dle"><button class="sb-dlr" data-act="sb-cell" data-kind="${kd}" data-v="${k}"><span class="sb-re">${K.ico}</span><span class="sb-rt"><b class="muted">＋ Pick ${esc(K.what === 'snack box' ? 'a snack box' : K.what === 'dinner' ? 'a dinner' : 'a ' + K.what)}</b></span></button></li>`;
      const h = sbHowMade(kd, k), note = ate ? '✓ eaten' : kd === 'dinner' ? (S.fromFrz[k] ? '🧊 from the freezer' : h && h.at ? `cook at ${h.at}${S.batch[k] === 2 && b.frz ? ' · ×2' : ''}` : '') : '';
      return `<li class="${ate ? 'done' : ''} ${open ? 'open' : ''}"><button class="sb-dlr" data-act="sb-dl-open" data-kind="${kd}" data-v="${k}" aria-expanded="${open}"><span class="sb-re">${b.e}</span><span class="sb-rt"><b>${esc(b.n)}</b><small>${K.ico} ${esc(K.l)} · ≈ ${b.kcal} kcal${note ? ' · ' + note : ''}${b.edited ? ' · ✏️' : ''}</small></span><span class="sb-chev" aria-hidden="true">${open ? '▴' : '▾'}</span></button>
        ${open ? `<div class="sb-dlx">${sbParts(b)}${b.how ? `<p class="sb-how">${esc(b.how)}</p>` : ''}${kd === 'dinner' && !ate && k >= tk ? sbDinnerOpts(k) : ''}
          <div class="btn-row">${ate ? `<span class="sb-ok">✓ Eaten</span><button class="btn sm soft" data-act="sb-uneat" data-kind="${kd}" data-k="${k}">Undo</button>` : `${k <= tk ? `<button class="btn primary sm" data-act="sb-eat" data-kind="${kd}" data-k="${k}">✓ Eaten</button>` : ''}<button class="btn sm" data-act="sb-edit" data-kind="${kd}" data-v="${b.id}" data-k="${k}">✏️ Change</button><button class="btn sm soft" data-act="sb-cell" data-kind="${kd}" data-v="${k}">⇄ Swap</button><button class="btn sm soft" data-act="sb-clear" data-kind="${kd}" data-k="${k}">Remove</button>`}</div></div>` : ''}</li>`; }).join('')}</ul></div>`;
}
function foodPrepTab() {
  const tk = keyOf(today()), days = sbWeekDays(), keys = days.map(keyOf), S = sb();
  const kind = SB_KINDS[ui.sbKind] ? ui.sbKind : (ui.sbKind = 'breakfast'), K = SB_KINDS[kind], P = S.plan[kind];
  if (!ui.sbFor || !keys.includes(ui.sbFor)) ui.sbFor = keys.includes(tk) ? tk : keys[0];
  const wkLabel = `${dfmt(days[0], { day: 'numeric', month: 'short' })} – ${dfmt(days[6], { day: 'numeric', month: 'short' })}`, until = sbUntilSat(ui.sbFor);
  // The whole week at the top: a column per day, a row per meal kind. Tap a day for its list, tap a cell to pick for it.
  const dayKcal = k => SB_KIND_IDS.reduce((a, kd) => { const b = sbOf(kd, k); return a + (b ? b.kcal : 0); }, 0);
  let h = `<section class="card sb-grid"><div class="sb-gh"><button class="navbtn" data-act="sb-wk" data-v="-1" aria-label="Previous week">‹</button><h2>📅 Your week <small>${esc(wkLabel)}</small></h2><button class="navbtn" data-act="sb-wk" data-v="1" aria-label="Next week">›</button></div>
    <div class="sb-gt" role="grid" aria-label="Your meals this week">
      <span></span>${days.map((dt, i) => { const k = keys[i]; return `<button class="sb-gd ${k === ui.sbFor ? 'on' : ''} ${k === tk ? 'today' : ''} ${k < tk ? 'past' : ''}" data-act="sb-for" data-v="${k}" aria-pressed="${k === ui.sbFor}"><small>${esc(dfmt(dt, { weekday: 'short' }))}</small><b>${dt.getDate()}</b></button>`; }).join('')}
      ${SB_KIND_IDS.map(kd => `<button class="sb-gk ${kd === kind ? 'on' : ''}" data-act="sb-kind" data-v="${kd}" aria-label="${esc(SB_KINDS[kd].l)}">${SB_KINDS[kd].ico}</button>${keys.map(k => { const b = sbOf(kd, k), ate = sbEaten(kd, k);
        return `<button class="sb-gc ${k === ui.sbFor ? 'col' : ''} ${k === ui.sbFor && kd === kind ? 'on' : ''} ${k < tk ? 'past' : ''} ${ate ? 'ate' : ''} ${b ? '' : 'empty'}" data-act="sb-cell" data-kind="${kd}" data-v="${k}" aria-label="${esc(SB_KINDS[kd].l)}, ${esc(sbDayName(k))}: ${b ? esc(b.n) : 'nothing yet'}">${b ? b.e : '＋'}${ate ? '<i>✓</i>' : ''}${kd === 'dinner' && b && sb().fromFrz[k] ? '<i class="frz">🧊</i>' : ''}</button>`; }).join('')}`).join('')}
      <span class="sb-gkc">kcal</span>${keys.map(k => { const n = dayKcal(k); return `<span class="sb-gkc ${k === ui.sbFor ? 'col' : ''}">${n || ''}</span>`; }).join('')}
    </div>
    ${sbDayMeals(ui.sbFor)}
    <div class="btn-row"><button class="btn sm primary" data-act="sb-week-open" data-v="${keyOf(days[0])}">🗓️ Plan this week step by step</button><button class="btn sm" data-act="mp-pr-open" data-v="${keyOf(days[0])}">🖨️ Print the week</button></div></section>`;
  h += `<div class="sb-kinds" role="tablist" id="sb-pick">${SB_KIND_IDS.map(id => `<button role="tab" class="chip ${id === kind ? 'on' : ''}" aria-selected="${id === kind}" data-act="sb-kind" data-v="${id}">${SB_KINDS[id].ico} ${SB_KINDS[id].l}</button>`).join('')}</div>`;
  h += `<div class="btn-row sb-kbtns"><button class="btn sm" data-act="sb-cell" data-kind="${kind}" data-v="${ui.sbFor}">📋 All ${esc(sbPlural(kind))}</button><button class="btn sm" data-act="sb-random">🎲 Fill empty days: ${esc(K.l.toLowerCase())}</button>${keys.some(k => P[k]) ? `<button class="btn sm soft" data-act="sb-clear-wk">Clear ${esc(K.l.toLowerCase())} this week</button>` : ''}</div>`;
  // Prep list and shopping for all three kinds
  const planned = keys.filter(k => SB_KIND_IDS.some(kd => S.plan[kd][k]));
  if (planned.length) {
    const items = planned.flatMap(k => SB_KIND_IDS.filter(kd => S.plan[kd][k]).map(kd => [kd, k])), nPacked = items.filter(([kd, k]) => S.packed[kd + ':' + k]).length, need = sbShopNeed(planned);
    h += `<section class="card"><h2>📦 Prep list <small>${nPacked} of ${items.length} ready</small></h2>
      <details class="sb-note-d"><summary class="muted">When is it made?</summary><p class="muted sb-note">Planned Monday to Friday? Then it's made on Sunday (${sbStyleOf(keyOf(days[0])) === 'wed' ? 'and Wednesday evening' : 'with the freezer for what doesn\'t keep'}). Otherwise the evening before, at ${esc(sbEve())}. The prep moments show up in Today's food and on the Plan tab.</p></details><p class="sb-note"><button class="sb-rec" data-act="sb-ics">📅 Add to calendar</button></p>
      <ul class="sb-prep">${planned.map(k => `<li class="sb-pday"><b>${esc(dfmt(parseKey(k), { weekday: 'long', day: 'numeric', month: 'short' }))}</b></li>${SB_KIND_IDS.filter(kd => S.plan[kd][k]).map(kd => { const b = sbOf(kd, k), key = kd + ':' + k, done = !!S.packed[key];
        const po = !!(ui.sbPrepOpen || {})[key];
        return `<li class="${done ? 'done' : ''} ${po ? 'open' : ''}"><button class="nx-tick" data-act="sb-pack" data-v="${key}" aria-pressed="${done}">${done ? '✓' : ''}</button><span><button class="sb-prow" data-act="sb-prep-open" data-v="${key}" aria-expanded="${po}"><b>${SB_KINDS[kd].ico} ${b.e} ${esc(b.n)}</b><i aria-hidden="true">${po ? '▴' : '▾'}</i></button>${po ? `<small>${kd === 'snack' ? b.parts.map(x => esc(x.t)).join(' · ') + (b.wp ? '' : ' · <em>keeps 2–4 days</em>') : `${esc(b.how)} Keeps ${esc(b.keeps)}.`}</small>` : ''}</span></li>`; }).join('')}`).join('')}</ul>
      ${need.recipes.length ? `<p class="sb-note"><b>To make this week:</b> ${need.recipes.map(r => `<button class="sb-rec" data-act="sb-rec" data-v="${r}">${SB_R[r].e} ${esc(SB_R[r].t)}</button>`).join(' ')}</p>` : ''}
</section>`;
  }
  h += shopCard(planned.length ? `<div class="btn-row" style="margin-top:8px"><button class="btn sm primary" data-act="sb-shop">＋ Add this week's meal prep (${shopWeek(planned).list.length})</button></div>` : '');
  // The freezer when there's something in it; everything else of this kind is one fold.
  { const st = Object.entries(S.stock).filter(([, n]) => n > 0); if (st.length) h += sbFreezerCard(); }
  h += fold('sbmore', '⋯ More', 'freezer, never suggest, recipes', (Object.values(S.stock).some(n => n > 0) ? '' : sbFreezerCard()) + `<h3 class="sb-mh">🚫 Never suggest</h3>${sbNeverBox()}<h3 class="sb-mh">👩‍🍳 Recipes</h3><div class="sb-recs">${Object.entries(SB_R).map(([id, r]) => sbRecipe(id, r)).join('')}</div>`, false);
  return h;
}
function sbCard(kind, b, P, keys, until) {
  const K = SB_KINDS[kind], isFor = P[ui.sbFor] === b.id, nWk = keys.filter(k => P[k] === b.id).length, lk = sbLike(kind, b.id), bl = sbBlocked(b);
  const cat = (K.cats.find(c => c[0] === b.cat) || ['', ''])[1], open = !!(ui.sbOpen || {})[kind + ':' + b.id];
  // A short row: name, kcal and Pick. Tap the row for the ingredients, how to make it and the other buttons.
  if (!open) return `<article class="sb-box sb-row ${isFor ? 'on' : ''} ${lk < 0 || bl ? 'nope' : ''}" data-box="${b.id}"><button class="sb-rowmain" data-act="sb-open" data-kind="${kind}" data-v="${b.id}" aria-expanded="false"><span class="sb-re">${b.e}</span><span class="sb-rt"><b>${esc(b.n)}</b><small>≈ ${b.kcal} kcal · ${esc(cat)}${kind === 'dinner' ? ` · ⏱ ${b.min} min${b.frz ? ' · 🧊' : ''}` : ''}${lk > 0 ? ' · 👍' : ''}${nWk ? ` · ${nWk}× this week` : ''}${bl ? ` · 🚫 ${esc(bl)}` : ''}</small></span><span class="sb-chev" aria-hidden="true">▾</span></button><button class="btn sm ${isFor ? 'soft' : 'primary'} sb-rowpick" data-act="sb-pick" data-v="${b.id}" aria-label="${isFor ? 'Picked' : 'Pick'} ${esc(b.n)} for ${esc(sbDayName(ui.sbFor))}">${isFor ? '✓' : 'Pick'}</button></article>`;
  return `<article class="sb-box sb-open ${isFor ? 'on' : ''} ${lk < 0 || bl ? 'nope' : ''}" data-box="${b.id}"><h3><button class="sb-rowmain" data-act="sb-open" data-kind="${kind}" data-v="${b.id}" aria-expanded="true"><span>${b.e}</span>${esc(b.n)}<span class="sb-chev" aria-hidden="true">▴</span></button><small class="sb-cat">${esc(cat)}</small>${nWk ? `<small class="sb-n">${nWk}× this week</small>` : ''}</h3><div class="sb-tags">${sbTags(kind, b)}${bl ? `<span class="sb-tag soft">🚫 has ${esc(bl)}</span>` : ''}</div>${sbParts(b)}${b.how ? `<p class="sb-how">${esc(b.how)}</p>` : ''}${b.shop ? `<details class="sb-shop"><summary>🛒 Shopping for 4</summary><ul>${b.shop.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>` : ''}${b.src ? `<p class="sb-src">📖 Inspired by ${esc(b.src)}</p>` : ''}
    <div class="btn-row"><button class="btn sm ${isFor ? 'soft' : 'primary'}" data-act="sb-pick" data-v="${b.id}">${isFor ? `✓ ${esc(sbDayName(ui.sbFor))}` : `Pick for ${esc(sbDayName(ui.sbFor))}`}</button>${until.length > 1 && kind !== 'dinner' ? `<button class="btn sm" data-act="sb-pick-wk" data-v="${b.id}">Every day until Saturday</button>` : ''}<button class="btn sm soft" data-act="sb-edit" data-kind="${kind}" data-v="${b.id}" data-k="${ui.sbFor}">✏️ Change</button>${sbLikeBtns(kind, b.id)}<button class="sb-del" data-act="sb-remove" data-kind="${kind}" data-v="${b.id}" aria-label="Remove ${esc(b.n)} from my list" title="Remove from my list">🗑️</button></div></article>`;
}
// The freezer card, on the page when there's something in it, else under ⋯ More.
function sbFreezerCard() {
  const st = Object.entries(sb().stock).filter(([, n]) => n > 0);
  return `<section class="card sb-freezer"><h2>🧊 In your freezer <small>${st.length ? `${st.reduce((a, [, n]) => a + n, 0)} dinners for 4` : 'empty'}</small></h2>${st.length ? `<ul class="sb-frz">${st.map(([id, n]) => { const b = sbBase('dinner', id); return `<li><span>${b.e} ${esc(b.n)}</span><b>${n}×</b><button class="sb-ed-b" data-act="sb-stock" data-v="${id}" data-n="-1" aria-label="One less">−</button><button class="sb-ed-b" data-act="sb-stock" data-v="${id}" data-n="1" aria-label="One more">＋</button></li>`; }).join('')}</ul>` : ''}
      <p class="muted sb-note">Cook 2 batches of a dinner that freezes well, and the second batch is counted here when you tick it off. Plan it on another day with <b>🧊 Take it from the freezer</b>: it comes out the evening before, and there's nothing to cook or buy.</p></section>`;
}
// Every option of one kind, with the filters: shown in the pick/swap sheet.
function sbOptsHtml(kind) {
  const S = sb(), K = SB_KINDS[kind], P = S.plan[kind], keys = sbWeekDays().map(keyOf), until = sbUntilSat(ui.sbFor);
  ui.sbCat = ui.sbCat || {}; const f = ui.sbCat[kind] || 'all', nc = !!ui.sbNc;
  const all = K.list.filter(b => !sbRemoved(kind, b.id)), gone = K.list.filter(b => sbRemoved(kind, b.id));
  const inCat = all.map(b => sbItem(kind, b.id)).filter(b => (f === 'all' || (f === 'wp' ? b.wp : f === 'frz' ? b.frz : b.cat === f)) && (!nc || b.nc));
  // 👍 first; 👎 and anything from your never list go to a folded list at the end. Removed ones are gone, until you bring them back.
  const shown = inCat.filter(b => sbOkToSuggest(kind, b)).sort((a, b) => sbLike(kind, b.id) - sbLike(kind, a.id)), hid = inCat.filter(b => !sbOkToSuggest(kind, b));
  return `<div class="sb-opts"><h2 class="sb-oh">${K.ico} All ${kind === 'snack' ? 'snack boxes' : kind === 'lunch' ? 'lunches' : kind === 'dinner' ? 'dinners' : 'breakfasts'} <small>${all.length} options, ${kind === 'snack' ? 'each 300–400 kcal' : kind === 'dinner' ? 'each 400–550 kcal' : 'each about 400 kcal'}</small></h2>
    <p class="muted sb-note">${kind === 'snack' ? 'Every box has one 🥚 protein, one 🍎 fibre and one 🍫 soul part, sometimes a ➕ topping. One box covers all the snack moments of a day.' : kind === 'dinner' ? 'Cooked for 4 on the day; the calories are for your own portion, and the shopping is for everyone. 🗑️ removes a dinner you don\'t like from the list.' : 'All of these can be made 1 or 2 days ahead.'} Picking for <b>${esc(sbDayName(ui.sbFor))}</b>.</p>
    <div class="sb-filter" role="group" aria-label="Categories">${[['all', 'All'], ...K.cats, ...(kind === 'snack' ? [['wp', '📦 Keeps a week']] : kind === 'dinner' ? [['frz', '🧊 Freezes well']] : [])].map(([v, l]) => `<button class="chip ${v === f ? 'on' : ''}" data-act="sb-filter" data-v="${v}" aria-pressed="${v === f}">${l} <small>${v === 'all' ? all.length : all.filter(b => v === 'wp' ? b.wp : v === 'frz' ? b.frz : b.cat === v).length}</small></button>`).join('')}
      ${kind === 'dinner' ? '' : `<button class="chip ${nc ? 'on' : ''}" data-act="sb-nc" aria-pressed="${nc}">🚫🍳 No cooking</button>`}</div>
    ${shown.length ? '' : '<p class="fx-empty">Nothing to show here.</p>'}
    <div class="sb-list">${shown.map(b => sbCard(kind, b, P, keys, until)).join('')}</div>
    ${hid.length ? `<details class="sb-hid"><summary>👎 Not again and never-list (${hid.length})</summary><div class="sb-list">${hid.map(b => sbCard(kind, b, P, keys, until)).join('')}</div></details>` : ''}
    ${gone.length ? `<details class="sb-hid sb-gone"><summary>🗑️ Removed (${gone.length})</summary><ul class="sb-frz">${gone.map(b => `<li><span>${b.e} ${esc(b.n)}</span><button class="btn sm soft" data-act="sb-restore" data-kind="${kind}" data-v="${b.id}">↩ Bring back</button></li>`).join('')}</ul></details>` : ''}</div>`;
}
const sbPlural = kind => kind === 'snack' ? 'snack boxes' : kind === 'lunch' ? 'lunches' : kind === 'dinner' ? 'dinners' : 'breakfasts';
// Every Meal prep option, searchable, on the ⭐ Mine tab.
function sbRecipeFinder() {
  return `<section class="card"><h2>👩‍🍳 Meal prep recipes <small>${SB_KIND_IDS.reduce((a, kd) => a + SB_KINDS[kd].list.filter(b => !b.mine).length, 0)}</small></h2>
    <input class="input" id="sb-rq" placeholder="Search: banana, wrap, curry, cottage cheese…" value="${esc(ui.sbRq || '')}" autocomplete="off"><div id="sb-rq-list">${sbRecipeHits()}</div></section>`;
}
function sbRecipeHits() {
  const q = (ui.sbRq || '').trim().toLowerCase();
  if (q.length < 2) return `<p class="muted sb-note">${SB_KIND_IDS.map(kd => `${SB_KINDS[kd].ico} ${SB_KINDS[kd].list.filter(b => !b.mine).length} ${sbPlural(kd)}`).join(' · ')}. Search by name or ingredient.</p>`;
  const hits = SB_KIND_IDS.flatMap(kd => SB_KINDS[kd].list.filter(b => !b.mine).map(b => [kd, sbItem(kd, b.id)]).filter(([, b]) => (b.n + ' ' + b.parts.map(x => x.t).join(' ')).toLowerCase().includes(q))).slice(0, 40);
  return hits.length ? `<div class="sb-list">${hits.map(([kd, b]) => `<button class="sb-hit" data-act="sb-view" data-kind="${kd}" data-v="${b.id}"><span class="sb-re">${b.e}</span><span class="sb-rt"><b>${esc(b.n)}</b><small>${SB_KINDS[kd].ico} ${esc(SB_KINDS[kd].l)} · ≈ ${b.kcal} kcal</small></span><span class="sb-chev">›</span></button>`).join('')}</div>` : '<p class="fx-empty">Nothing found.</p>';
}
document.addEventListener('input', e => { if (e.target.id !== 'sb-rq') return; ui.sbRq = e.target.value; const el = $('#sb-rq-list'); if (el) el.innerHTML = sbRecipeHits(); });
function sbViewSheet() {
  const kind = sheet.mk, b = sbItem(kind, sheet.id), K = SB_KINDS[kind]; if (!b) return ['', '', ''];
  return [`${b.e} ${esc(b.n)}`, `<p class="muted" style="margin-top:0">${K.ico} ${esc(K.l)} · ≈ ${b.kcal} kcal${kind === 'dinner' ? ` · ⏱ ${b.min} min` : ` · keeps ${esc(b.keeps)}`}</p>${sbParts(b)}${b.how ? `<p class="sb-how">${esc(b.how)}</p>` : ''}${b.shop ? `<details class="sb-shop"><summary>🛒 Shopping for 4</summary><ul>${b.shop.map(t => `<li>${esc(typeof shopLine === "function" ? shopLine(t) : t)}</li>`).join('')}</ul></details>` : ''}${b.src ? `<p class="sb-src">📖 Inspired by ${esc(b.src)}</p>` : ''}`,
    `<button class="btn primary" data-act="sb-plan-it" data-kind="${kind}" data-v="${b.id}">🗓️ Plan it</button><span class="spacer"></span><button class="btn" data-act="close">Close</button>`];
}
// Plan an option on the first day from today that has nothing of its kind yet (Undo in the toast), and show your week.
function sbPlanIt(kind, id) {
  if (sheet) closeSheet(); const tk = keyOf(today()); ui.sbWeek = sbSunday(today());
  const keys = sbWeekDays().map(keyOf).filter(k => k >= tk), P = sb().plan[kind], k = keys.find(x => !P[x]) || tk;
  ui.view = 'food'; ui.fdTab = 'prep'; ui.sbKind = kind; ui.sbFor = k; sbPick(kind, id, [k]); window.scrollTo(0, 0);
}
// ⇄ Pick or swap one meal: the options for that day and kind, in a sheet over your week.
function sbSwapOpen(kind, k) { ui.sbKind = kind; ui.sbFor = k; if (sheet) closeSheet(); openSheet({ kind: 'sb-swap', mk: kind, k }); }
function sbSwapSheet() {
  const kind = sheet.mk, k = sheet.k, K = SB_KINDS[kind]; ui.sbKind = kind; ui.sbFor = k;
  const cur = sbOf(kind, k);
  return [`${K.ico} ${cur ? 'Swap' : 'Pick'} ${esc(K.what)} · ${esc(sbCap(sbDayName(k)))}`,
    `${cur ? `<p class="sb-swcur">Now: <b>${cur.e} ${esc(cur.n)}</b> <small>≈ ${cur.kcal} kcal</small></p>` : ''}${sbOptsHtml(kind)}`,
    `${cur ? `<button class="btn soft" data-act="sb-clear" data-kind="${kind}" data-k="${k}">Remove</button>` : ''}<span class="spacer"></span><button class="btn" data-act="close">Close</button>`];
}
const sbLikeBtns = (kind, id) => { const lk = sbLike(kind, id); return `<span class="sb-like"><button class="${lk > 0 ? 'on' : ''}" data-act="sb-like" data-kind="${kind}" data-v="${id}" data-n="1" aria-pressed="${lk > 0}" aria-label="I like this, again please">👍</button><button class="${lk < 0 ? 'on' : ''}" data-act="sb-like" data-kind="${kind}" data-v="${id}" data-n="-1" aria-pressed="${lk < 0}" aria-label="Not again">👎</button></span>`; };
function sbNeverBox() {
  return `<p class="muted sb-note">Options with these words are never suggested by 🎲 or the week planner, and move to the end of the list. "Without raisins" doesn't count as raisins.</p>
    <div class="sb-ed-sug">${sb().never.map((w, i) => `<button class="chip" data-act="sb-never-del" data-v="${i}" aria-label="Remove ${esc(w)}">${esc(w)} ✕</button>`).join('') || '<span class="muted">Nothing yet.</span>'}</div>
    <div class="inline sb-ed-own"><input class="input" id="sb-never-t" maxlength="30" placeholder="A word, e.g. olives"><button class="btn" data-act="sb-never-add">Add</button></div>`;
}
// Pick options for empty days: 👍 first, then ones you haven't rated; never 👎 or never-list ones. Optionally only what keeps or freezes.
function sbSuggest(kind, n, opt = {}) {
  const used = new Set(opt.used || []), ok = SB_KINDS[kind].list.map(b => sbItem(kind, b.id)).filter(b => sbOkToSuggest(kind, b) && !used.has(b.id) && (!opt.fit || opt.fit(b)));
  const pool = ok.sort(() => Math.random() - .5).sort((a, b) => sbLike(kind, b.id) - sbLike(kind, a.id) || (opt.rank ? opt.rank(b) - opt.rank(a) : 0));
  const all = pool.length ? pool : SB_KINDS[kind].list.filter(b => sbOkToSuggest(kind, b));
  return Array.from({ length: n }, (_, i) => all.length ? all[i % all.length].id : null);
}
const sbRecipe = (id, r) => `<article class="sb-recipe" id="sb-r-${id}"><h3>${r.e} ${esc(r.t)}</h3><p class="muted">${esc(r.makes)} · keeps ${esc(r.keeps)}</p><h4 class="sb-need">You need</h4><ul class="sb-ing">${r.ing.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p>${esc(r.how)}</p></article>`;

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="sb-"]'); if (!t) return;
  const v = t.dataset.v, S = sb(), keys = sbWeekDays().map(keyOf), kind = SB_KINDS[ui.sbKind] ? ui.sbKind : 'breakfast', P = S.plan[kind];
  switch (t.dataset.act) {
    case 'sb-go': if (sheet) closeSheet(); ui.view = 'food'; ui.fdTab = 'prep'; ui.sbWeek = sbSunday(today()); ui.sbFor = keyOf(today()); render(); window.scrollTo(0, 0); break;
    case 'sb-eat': if (sheet && t.dataset.close) closeSheet(); sbEat(t.dataset.kind, t.dataset.k); break;
    case 'sb-uneat': sbUneat(t.dataset.kind, t.dataset.k); toast('Undone'); break;
    case 'sb-kind': ui.sbKind = v; render(); break;
    case 'sb-wk': ui.sbWeek = addDays(ui.sbWeek || sbSunday(today()), 7 * Number(v)); ui.sbFor = null; render(); break;
    case 'sb-for': ui.sbFor = v; render(); break;
    case 'sb-cell': sbSwapOpen(t.dataset.kind, v); break;
    case 'sb-view': if (sheet) closeSheet(); openSheet({ kind: 'sb-view', mk: t.dataset.kind, id: v }); break;
    case 'sb-plan-it': sbPlanIt(t.dataset.kind, v); break;
    case 'sb-mine-plan': sbPlanIt('dinner', v); break;
    case 'sb-trow-open': { ui.sbTaskOpen = ui.sbTaskOpen || {}; if (ui.sbTaskOpen[v]) delete ui.sbTaskOpen[v]; else ui.sbTaskOpen[v] = true; render(); break; }
    case 'sb-prep-open': { ui.sbPrepOpen = ui.sbPrepOpen || {}; if (ui.sbPrepOpen[v]) delete ui.sbPrepOpen[v]; else ui.sbPrepOpen[v] = true; render(); break; }
    case 'sb-dl-open': { ui.sbDayOpen = ui.sbDayOpen || {}; const key = t.dataset.kind + ':' + v; if (ui.sbDayOpen[key]) delete ui.sbDayOpen[key]; else ui.sbDayOpen[key] = true; render(); break; }
    case 'sb-pick': {
      if (!(sheet && sheet.kind === 'sb-swap')) { sbPick(kind, P[ui.sbFor] === v ? null : v, [ui.sbFor]); break; }
      // From the swap sheet: put it on that day, back to the week, and offer the other days that had the old one.
      const day = ui.sbFor, old = P[day], tk = keyOf(today()); closeSheet(); if (old === v) break;
      const others = old ? keys.filter(k => k !== day && k >= tk && P[k] === old) : [];
      sbPick(kind, v, [day]);
      if (others.length) { const b = sbItem(kind, v), o = sbItem(kind, old); toast(`${b.e} ${b.n} for ${sbDayName(day)}. ${o.n} is also on ${others.map(sbDayName).join(', ')}.`, { label: 'Swap those too', fn: () => sbPick(kind, v, others) }); }
      break; }
    case 'sb-pick-wk': if (sheet && sheet.kind === 'sb-swap') closeSheet(); sbPick(kind, v, sbUntilSat(ui.sbFor)); break;
    case 'sb-clear': if (sheet && sheet.kind === 'sb-swap') closeSheet(); sbPick(t.dataset.kind || kind, null, [t.dataset.k || ui.sbFor]); break;
    case 'sb-clear-wk': sbPick(kind, null, keys.filter(k => P[k])); break;
    case 'sb-random': {
      // Fill the open days (from today on) with options not used yet this week; for snacks, keep-a-week boxes first.
      const tk = keyOf(today()), open = keys.filter(k => k >= tk && !P[k]); if (!open.length) { toast('Every day left this week already has something.'); break; }
      const ids = sbSuggest(kind, open.length, { used: keys.map(k => P[k]).filter(Boolean), rank: b => (b.wp ? 1 : 0) });
      open.forEach((k, i) => { if (ids[i]) P[k] = ids[i]; }); save(); render();
      toast(`🎲 ${plural(open.length, 'day')} filled`, { label: 'Undo', fn: () => { open.forEach(k => delete sb().plan[kind][k]); save(); render(); } }); break; }
    case 'sb-pack': if (S.packed[v]) delete S.packed[v]; else S.packed[v] = true; save(); render(); break;
    case 'sb-shop': {
      const [n, u] = shopAddWeek(keys.filter(k => SB_KIND_IDS.some(kd => S.plan[kd][k])));
      render(); toast(n || u ? `🛒 ${[n ? plural(n, 'item') + ' added' : '', u ? plural(u, 'amount') + ' updated' : ''].filter(Boolean).join(', ')} on your shopping list` : 'Everything is already on your shopping list.'); break; }
    case 'sb-filter': ui.sbCat = ui.sbCat || {}; ui.sbCat[kind] = v; render(); break;
    case 'sb-nc': ui.sbNc = !ui.sbNc; render(); break;
    case 'sb-rec': { if (sheet) closeSheet(); openSheet({ kind: 'sb-rec', r: v }); break; }
    case 'sb-like': { const key = t.dataset.kind + ':' + v, n = Number(t.dataset.n), b = sbItem(t.dataset.kind, v); if (S.like[key] === n) delete S.like[key]; else S.like[key] = n; save(); if (sheet) renderSheet(); render();
      toast(S.like[key] === 1 ? `👍 ${b.n}: suggested more often` : S.like[key] === -1 ? `👎 ${b.n}: not suggested any more` : 'Rating removed'); break; }
    case 'sb-never-add': { const w = str(($('#sb-never-t') || {}).value, 30).toLowerCase().trim(); if (!w) break; if (!S.never.includes(w)) S.never.push(w); save(); render(); toast(`🚫 "${w}" won't be suggested`); break; }
    case 'sb-never-del': { const w = S.never[Number(v)]; S.never.splice(Number(v), 1); save(); render(); toast(`"${w}" removed`, { label: 'Undo', fn: () => { sb().never.push(w); save(); render(); } }); break; }
    case 'sb-week-open': sbWeekOpen(v || null); break;
    case 'sb-open': { ui.sbOpen = ui.sbOpen || {}; const k = t.dataset.kind + ':' + v; if (ui.sbOpen[k]) delete ui.sbOpen[k]; else ui.sbOpen[k] = true; render(); break; }
    case 'sb-remove': { const key = t.dataset.kind + ':' + v, b = sbBase(t.dataset.kind, v); S.removed[key] = true; save(); render();
      toast(`🗑️ ${b.n} removed from your list`, { label: 'Undo', fn: () => { delete sb().removed[key]; save(); render(); } }); break; }
    case 'sb-restore': { delete S.removed[t.dataset.kind + ':' + v]; save(); render(); toast(`↩ ${sbBase(t.dataset.kind, v).n} is back`); break; }
    case 'sb-batch': { const k = t.dataset.k; if (v === '2') S.batch[k] = 2; else delete S.batch[k]; save(); if (sheet) renderSheet(); render();
      if (v === '2') toast('🍲🍲 2 batches: 4 for that day, 4 portions for the freezer. Shopping ×2.'); break; }
    case 'sb-frz': { const k = t.dataset.k; if (S.fromFrz[k]) delete S.fromFrz[k]; else { S.fromFrz[k] = true; delete S.batch[k]; } save(); if (sheet) renderSheet(); render();
      if (S.fromFrz[k]) toast('🧊 From the freezer: it comes out the evening before'); break; }
    case 'sb-stock': { const n = Math.max(0, sbStock(v) + Number(t.dataset.n)); if (n) S.stock[v] = n; else delete S.stock[v]; save(); render(); break; }
    case 'sb-ics': sbDownloadIcs(); break;
  }
  if (sheet && sheet.kind === 'sb-swap') renderSheet();
});
function sbSheet() { const r = SB_R[sheet.r]; if (!r) return ['', '', '']; return [`${r.e} ${esc(r.t)}`, sbRecipe(sheet.r, r), '<button class="btn" data-act="close">Close</button>']; }

/* ---------- In your daily plan: when to make things, freeze, thaw and eat them ---------- */
// One schedule that Today, the Plan tab, Next up, the reminders and the calendar all read.
// - A kind planned for the whole working week (Monday to Friday) is made on Sunday: breakfasts while you make Sunday
//   breakfast, lunches with Sunday lunch, snack boxes on Sunday evening. Saturday and Sunday are made on the spot.
//   What won't keep until its day: style A puts it in the freezer (out again the evening before) if it freezes well,
//   style B makes it on Wednesday evening if it keeps from there; anything else is made the evening before.
// - Otherwise everything is made the evening before, at your prep time (19:00).
// - Anything whose making moment has passed (planned late) moves to today, "as soon as you can".
const sbKeepDays = b => b.wp ? 7 : Math.max(1, parseInt(b.keeps, 10) || 2);
const sbEve = () => (sb().set && isHM(sb().set.eve)) ? sb().set.eve : '19:00';
const sbStyleOf = sun => sb().wkStyle[sun] || sb().set.style || 'freeze';
const sbWeekPlanned = (kind, sun) => [1, 2, 3, 4, 5].every(i => sb().plan[kind][keyOf(addDays(parseKey(sun), i))]);
const sbMealAt = kind => (mealDef(kind) || {}).time || (kind === 'breakfast' ? '08:00' : '12:30');
const sbDayWord = k => k === keyOf(today()) ? 'today' : k === keyOf(addDays(today(), 1)) ? 'tomorrow' : dfmt(parseKey(k), { weekday: 'short' });
const sbDayList = ks => ks.length > 2 && ks.every((k, i) => !i || (parseKey(k) - parseKey(ks[i - 1])) === 864e5) ? `${sbDayWord(ks[0])}–${sbDayWord(ks[ks.length - 1])}` : ks.map(sbDayWord).join(', ');
const sbLow = n => n.charAt(0).toLowerCase() + n.slice(1);
// Where and when each planned day's food gets made.
function sbHowMade(kind, k) {
  const b = sbOf(kind, k); if (!b) return null;
  // Dinner is cooked on the day, starting its cooking time before dinner; or it comes out of the freezer the evening before.
  if (kind === 'dinner') { if (sb().fromFrz[k]) return { thawOnly: true };
    return { day: k, at: hmBefore(sbMealAt('dinner'), Math.max(15, b.min || 30)), why: 'cook', cook: true, batch: sb().batch[k] === 2 && b.frz ? 2 : 1 }; }
  const d = parseKey(k), dow = d.getDay(), sun = keyOf(sbSunday(d)), eve = sbEve(), before = keyOf(addDays(d, -1));
  if (sbWeekPlanned(kind, sun)) {
    if (dow === 0 || dow === 6) return { spot: true };
    const sunAt = kind === 'snack' ? eve : sbMealAt(kind), keep = sbKeepDays(b), style = sbStyleOf(sun), why = kind === 'snack' ? 'Sunday evening' : `while you make Sunday ${kind}`;
    if (dow <= keep) return { day: sun, at: sunAt, why };
    if (style === 'freeze' && b.frz) return { day: sun, at: sunAt, why, frz: true };
    if (style === 'wed' && dow >= 4 && dow - 3 <= keep) return { day: keyOf(addDays(parseKey(sun), 3)), at: eve, why: 'Wednesday evening' };
  }
  return { day: before, at: eve, why: 'the evening before' };
}
function sbSchedule() { return memo('sbSched', sbSchedule0); }
function sbSchedule0() {
  const S = sb(), tk = keyOf(today()), groups = new Map(), thaw = new Map();
  for (let i = 0; i < 15; i++) { const k = keyOf(addDays(today(), i));
    for (const kind of SB_KIND_IDS) { const h = sbHowMade(kind, k); if (!h || h.spot) continue; const b = sbOf(kind, k);
      if (h.thawOnly) { const td = keyOf(addDays(parseKey(k), -1)), tday = td < tk ? tk : td;
        thaw.set([tday, kind, k].join('|'), { type: 'thaw', kind, day: tday, at: td < tk ? null : sbEve(), eat: [k], b, dinner: true }); continue; }
      if (h.cook) { groups.set([k, 'dinner'].join('|'), { type: 'make', kind, day: k < tk ? tk : k, at: h.at, why: 'cook', b, eat: [k], frz: [], boxes: [b], cook: true, batch: h.batch }); continue; }
      let day = h.day, at = h.at; if (day < tk) { day = tk; at = null; }
      const gk = [day, at, kind, kind === 'snack' ? '' : b.id + JSON.stringify(b.parts.map(x => x.t))].join('|');
      if (!groups.has(gk)) groups.set(gk, { type: 'make', kind, day, at, why: day === h.day ? h.why : 'planned late', b, eat: [], frz: [], boxes: [] });
      const g = groups.get(gk); g.eat.push(k); g.boxes.push(b); if (h.frz) { g.frz.push(k);
        const td = keyOf(addDays(parseKey(k), -1)), tday = td < tk ? tk : td, tkey = [tday, kind].join('|');
        if (!thaw.has(tkey)) thaw.set(tkey, { type: 'thaw', kind, day: tday, at: td < tk ? null : sbEve(), eat: [], b }); thaw.get(tkey).eat.push(k); } } }
  const out = [...groups.values(), ...thaw.values()];
  for (const g of out) {
    g.keys = g.eat.map(k => g.kind + ':' + k); const K = SB_KINDS[g.kind];
    if (g.type === 'thaw' && g.dinner) { g.ref = 'th:' + g.keys[0]; g.done = !!S.thawed[g.keys[0]]; g.ico = '🧊';
      g.t = `Take ${sbLow(g.b.n)} (dinner for 4) out of the freezer`; g.sub = `For ${sbDayWord(g.eat[0])}'s dinner · into the fridge overnight, then just reheat`; continue; }
    if (g.type === 'thaw') { g.ref = 'th:' + g.keys[0]; g.done = g.keys.every(x => S.thawed[x]); g.ico = '🧊';
      g.t = `Take ${g.eat.length > 1 ? `${g.eat.length} portions` : sbDayWord(g.eat[0]) + '\'s'} ${g.b ? sbLow(g.b.n) : K.what} out of the freezer`; g.sub = `${K.ico} ${K.l} · into the fridge, so it's thawed in time`; continue; }
    g.ref = 'mk:' + g.keys[0]; g.done = g.eat.every(k => S.packed[g.kind + ':' + k] || sbEaten(g.kind, k));
    const fr = g.eat.filter(k => !g.frz.includes(k)), when = g.at ? (g.why === 'the evening before' ? '' : g.why) : 'as soon as you can';
    if (g.cook) { g.ico = g.b.e; g.t = `Cook ${sbLow(g.b.n)}${g.batch === 2 ? ' × 2 batches' : ''}`;
      g.sub = [`for 4${g.batch === 2 ? ', plus 4 portions for the freezer' : ''}`, `⏱ about ${g.b.min} min`, g.b.how].join(' · '); continue; }
    if (g.kind === 'snack') { g.ico = '🧺'; g.t = `Pack ${g.eat.length > 1 ? `${g.eat.length} snack boxes` : 'your snack box'} for ${sbDayList(g.eat)}`; g.sub = [when, [...new Set(g.boxes.map(x => `${x.e} ${x.n}`))].join(' · ')].filter(Boolean).join(' · '); }
    else { g.ico = g.b.e; g.t = `Make ${g.eat.length > 1 ? `${g.eat.length}× ` : ''}${sbLow(g.b.n)} for ${sbDayList(g.eat)}`;
      g.sub = [when, g.frz.length ? `🥶 fridge: ${fr.length ? sbDayList(fr) : 'none'} · 🧊 freezer: ${sbDayList(g.frz)}` : ''].filter(Boolean).join(' · '); }
  }
  return out.sort((a, b) => a.day.localeCompare(b.day) || (a.at || '').localeCompare(b.at || ''));
}
// What to eat on a day.
function sbEatTasks(k) {
  const out = [], d = state.days[k] || {}, isT = k === keyOf(today());
  for (const kind of SB_KIND_IDS) { const b = sbOf(kind, k); if (!b) continue;
    const slots = sbSlots(kind), ate = sbEaten(kind, k) || slots.every(s => d.meals && d.meals[s]);
    const at = isT ? usualTime(slots.find(s => !(d.meals && d.meals[s])) || slots[0]) : sbMealAt(kind === 'snack' ? 'afternoon' : kind);
    const h = sbHowMade(kind, k), spot = h && h.spot;
    out.push({ type: 'eat', ref: `ea:${kind}:${k}`, kind, b, at, done: ate, ico: kind === 'snack' ? '🧺' : b.e,
      t: kind === 'snack' ? `Snack box: ${b.n}` : `${SB_KINDS[kind].l}: ${sbLow(b.n)}`, sub: [spot ? 'make it fresh, on the spot' : '', kind === 'snack' ? 'covers all snack moments' : '', kind === 'dinner' ? (sb().fromFrz[k] ? 'from the freezer: just reheat' : `your portion ≈ ${b.kcal} kcal`) : ''].filter(Boolean).join(' · ') });
  }
  return out;
}
// Everything food on one day, in time order (as soon as you can first).
function sbDayTasks(k = keyOf(today())) { return memo('sbDay' + k, () => [...sbEatTasks(k), ...sbSchedule().filter(g => g.day === k)].sort((a, b) => (a.at || '00:00').localeCompare(b.at || '00:00'))); }
// For Next up: due when its time is near (meals 30 minutes before, making 10 minutes before); "as soon as you can" always.
function sbTasksToday() {
  const now = nowMin(), L = sbDayTasks().filter(x => !x.done);
  const due = x => x.at == null || now >= (toMin(x.at) ?? 0) - (x.type === 'eat' ? 30 : 10);
  return { eat: L.filter(x => x.type === 'eat').map(x => ({ ...x, due: due(x) })), make: L.filter(x => x.type !== 'eat').map(x => ({ ...x, due: due(x) })) };
}
function sbTaskDone(ref) {
  const [ty, kind, k] = String(ref || '').split(':');
  if (ty === 'ea') { if (!sbEaten(kind, k)) sbEat(kind, k); return true; }
  const g = sbSchedule().find(x => x.ref === ref); if (!g) return ty === 'mk' || ty === 'th';
  if (ty === 'mk') { g.keys.forEach(x => { sb().packed[x] = true; }); if (g.cook && g.batch === 2) sb().stock[g.b.id] = sbStock(g.b.id) + 1; }
  if (ty === 'th') { g.keys.forEach(x => { sb().thawed[x] = true; }); if (g.dinner) { const n = sbStock(g.b.id) - 1; if (n > 0) sb().stock[g.b.id] = n; else delete sb().stock[g.b.id]; } }
  save(); return true;
}
function sbTaskUndo(ref) {
  const g = sbSchedule().find(x => x.ref === ref); if (!g) return;
  g.keys.forEach(x => { delete sb()[g.type === 'thaw' ? 'thawed' : 'packed'][x]; });
  if (g.cook && g.batch === 2) { const n = sbStock(g.b.id) - 1; if (n > 0) sb().stock[g.b.id] = n; else delete sb().stock[g.b.id]; }
  if (g.dinner) sb().stock[g.b.id] = sbStock(g.b.id) + 1;
  save();
}
// The planned meal, shown on the open meal in "Your rhythm" and the Food day line.
function sbPlannedFor(k, slot) {
  for (const kind of SB_KIND_IDS) { if (!sbSlots(kind).includes(slot)) continue; const b = sbOf(kind, k); if (b && !sbEaten(kind, k)) return { kind, b }; }
  return null;
}
// Ticking an open meal that has a plan logs the plan, with its foods.
function sbTick(k, slot) { const p = sbPlannedFor(k, slot); if (!p) return false; sbEat(p.kind, k); return true; }

/* ---------- Food in your day ---------- */
const sbRow = x => `<li class="fx-td sb-trow ${x.done ? 'done' : ''}"><span class="sb-at">${x.at || 'now'}</span><button class="nx-tick" data-act="sb-task" data-v="${esc(x.ref)}" aria-pressed="${x.done}" aria-label="${x.done ? 'Undo' : 'Done'}: ${esc(x.t)}">${x.done ? '✓' : ''}</button><span class="sb-tt"><b>${esc(x.ico)} ${esc(x.t)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span></li>`;
// A food to-do as a short row: the instructions open on a tap.
const sbRowShort = x => { const o = !!(ui.sbTaskOpen || {})[x.ref]; return `<li class="fx-td sb-trow ${x.done ? 'done' : ''}"><span class="sb-at">${x.at || 'now'}</span><button class="nx-tick" data-act="sb-task" data-v="${esc(x.ref)}" aria-pressed="${x.done}" aria-label="${x.done ? 'Undo' : 'Done'}: ${esc(x.t)}">${x.done ? '✓' : ''}</button><span class="sb-tt"><button class="sb-prow" data-act="sb-trow-open" data-v="${esc(x.ref)}" aria-expanded="${o}"><b>${esc(x.ico)} ${esc(x.t)}</b>${x.sub ? `<i aria-hidden="true">${o ? '▴' : '▾'}</i>` : ''}</button>${o && x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span></li>`; };
const sbAnyPlan = () => SB_KIND_IDS.some(kind => Object.keys(sb().plan[kind]).length);
// Is the coming working week still empty? Then suggest planning it (from Friday on, and on Sunday for this week).
function sbPlanNudge() {
  const d = today(), dow = d.getDay(), sun = keyOf(dow === 0 ? d : addDays(sbSunday(d), 7));
  if (![0, 5, 6].includes(dow)) return '';
  return SB_KIND_IDS.some(kind => [1, 2, 3, 4, 5].some(i => sb().plan[kind][keyOf(addDays(parseKey(sun), i))])) ? '' : sun;
}
// Today: one slim line under Next up.
function sbTodayLine() {
  const L = sbDayTasks(), nudge = sbPlanNudge();
  if (!L.length && !nudge) return '';
  const open = L.filter(x => !x.done), chips = L.map(x => `<button class="sb-chip ${x.done ? 'done' : ''} ${x.type}" data-act="sb-task" data-v="${esc(x.ref)}" aria-pressed="${x.done}" title="${esc(x.t)}">${x.done ? '✓' : esc(x.ico)} <span>${x.at ? `${x.at} ` : ''}${esc(x.type === 'eat' ? x.b.n : x.type === 'thaw' ? 'from the freezer' : x.cook ? 'cook ' + sbLow(x.b.n) : x.kind === 'snack' ? 'pack boxes' : 'make ' + sbLow(x.b.n))}</span></button>`).join('');
  return `<section class="card sb-line"><div class="sb-line-h"><b>🍽️ Today's food</b><small>${L.length ? (open.length ? `${open.length} to go` : 'all done ✓') : ''}</small><button class="btn sm soft" data-act="nav" data-view="plan">📋</button></div>
    ${L.length ? `<div class="sb-chips">${chips}</div>` : ''}${nudge ? `<button class="btn sm sb-nudge" data-act="sb-week-open" data-v="${nudge}">🗓️ Plan next week's food</button>` : ''}</section>`;
}
// Plan tab: food as its own group inside Today.
function sbPlanBucket() {
  // Only the work: make, cook, take out of the freezer, pack. Eating is in the meal timeline under Food on Today.
  const L = sbDayTasks().filter(x => x.type !== 'eat'), tom = sbDayTasks(keyOf(addDays(today(), 1))).filter(x => x.type !== 'eat'), nudge = sbPlanNudge();
  const body = L.length ? `<ul class="fx-list">${L.map(sbRowShort).join('')}</ul>` : `<p class="fx-empty">${sbAnyPlan() ? 'Nothing to make or cook today.' : 'Plan your meals, and what to make or cook shows up here.'}</p>`;
  return `<div class="fx-bucket food"><h3>🍳 Food <small>${L.length ? `${L.filter(x => x.done).length}/${L.length} · its own group` : 'its own group'}</small></h3>${body}
    ${tom.length ? `<p class="muted sb-note">Tomorrow: ${tom.map(x => `${x.at ? x.at + ' ' : ''}${esc(x.t)}`).join(' · ')}</p>` : ''}
    <div class="btn-row">${nudge ? `<button class="btn sm primary" data-act="sb-week-open" data-v="${nudge}">🗓️ Plan next week</button>` : '<button class="btn sm" data-act="sb-week-open">🗓️ Plan my week</button>'}<button class="btn sm soft" data-act="sb-go">Meal prep</button></div></div>`;
}
// Plan tab: the whole day at a glance, anchors, to-dos with a time, meals and prep moments together.
function sbDayCard() {
  const now = nowMin(), rows = [
    // An anchor like "Dinner" at the same time as the planned dinner shows once, as the dinner.
    ...fxToday().filter(a => !sbDayTasks().some(x => x.at === a.at && x.t.toLowerCase().startsWith(fxText(a.t).toLowerCase()))).map(a => ({ at: a.at, ico: a.ico, t: fxText(a.t), cls: 'anchor' })),
    ...fxTodos('today').filter(x => x.at && !x.done).map(x => ({ at: x.at, ico: '📌', t: x.t, cls: 'todo' })),
    ...sbDayTasks().filter(x => x.at).map(x => ({ at: x.at, ico: x.ico, t: x.t, cls: 'food' + (x.done ? ' done' : '') })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  if (!rows.length) return '';
  let h = '', nowDone = false; const nx = rows.find(r => toMin(r.at) >= now);
  for (const r of rows) { if (!nowDone && toMin(r.at) > now) { h += `<li class="sb-now"><span>${nowHM()}</span><b>now</b></li>`; nowDone = true; }
    h += `<li class="${r.cls} ${toMin(r.at) < now ? 'past' : ''}"><span>${r.at}</span><b>${esc(r.ico)} ${esc(r.t)}</b></li>`; }
  if (!nowDone) h += `<li class="sb-now"><span>${nowHM()}</span><b>now</b></li>`;
  return fold('fxday', '🕒 Your day', nx ? `next: ${nx.at} ${esc(nx.t.length > 28 ? nx.t.slice(0, 27) + '…' : nx.t)}` : 'anchors, plans and food', `<ul class="sb-sched">${h}</ul>`, false);
}
document.addEventListener('click', e => { const t = e.target.closest('[data-act="sb-task"]'); if (!t) return;
  const ref = t.dataset.v, done = t.getAttribute('aria-pressed') === 'true';
  if (done) { if (ref.startsWith('ea:')) { const [, kind, k] = ref.split(':'); sbUneat(kind, k); toast('Undone'); } else { sbTaskUndo(ref); render(); } return; }
  sbTaskDone(ref); render(); if (!ref.startsWith('ea:')) toast('✓ Done. Future you says thank you 💛'); });

/* ---------- Reminders: a heads-up before each prep moment, and in the calendar ---------- */
function sbWatch(fire, warn) {
  for (const x of sbDayTasks()) { if (x.type === 'eat' || x.done || !x.at) continue; const m = toMin(x.at);
    if (warn) fire('sbw-' + x.ref, m - warn, `⏳ In ${warn} minutes: ${x.t}`, 'Food prep from your meal plan.', () => { ui.view = 'plan'; render(); });
    fire('sbt-' + x.ref, m, `${x.ico} ${x.t}`, 'Food prep time. Open Rhythm for the details.', () => { ui.view = 'plan'; render(); }); }
}
// One calendar event per prep moment in the next two weeks, with an alarm a few minutes before.
function sbIcs(stamp) {
  const warn = (typeof fx === 'function' && fx().set.warn) || 10, out = [];
  for (const g of sbSchedule()) { if (g.done || !g.at) continue;
    out.push('BEGIN:VEVENT', `UID:rhythm-food-${g.ref.replace(/:/g, '-')}@rhythm-app`, `DTSTAMP:${stamp}`, `DTSTART:${g.day.replace(/-/g, '')}T${g.at.replace(':', '')}00`, 'DURATION:PT20M',
      `SUMMARY:${g.ico} ${g.t}`, `DESCRIPTION:${String(g.sub || '').replace(/[\r\n]+/g, ' ').slice(0, 300)}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER:-PT${warn}M`, `DESCRIPTION:${g.t}`, 'END:VALARM', 'END:VEVENT'); }
  return out;
}
function sbDownloadIcs() {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), ev = sbIcs(stamp);
  if (!ev.length) { toast('No prep moments planned yet.'); return; }
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rhythm//Food prep//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Rhythm food prep', ...ev, 'END:VCALENDAR'].join('\r\n') + '\r\n';
  const blob = new Blob([txt], { type: 'text/calendar' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'rhythm-food-prep.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast('Open the file to add your prep moments to your calendar 📅');
}

/* ---------- Change a box or meal: remove, exchange or add, once or always ---------- */
// The new total is shown before anything is saved; for an exchange or an addition, every choice shows the total it would give.
const sbSame = (a, b) => JSON.stringify(a.map(x => [x.t, x.kcal])) === JSON.stringify(b.map(x => [x.t, x.kcal]));
const sbSum = parts => parts.reduce((a, x) => a + (x.kcal || 0), 0);
function sbEditOpen(kind, id, day) {
  const planned = day && sb().plan[kind][day] === id, b = planned ? sbOf(kind, day) : sbItem(kind, id); if (!b) return;
  if (sheet) closeSheet();
  openSheet({ kind: 'sb-edit', mk: kind, id, day: day || null, parts: b.parts.map(x => ({ ...x, buy: [...(x.buy || [])] })), start: b.parts.map(x => ({ ...x })), was: b.kcal, edited: b.edited || null, pick: null, g: 'f' });
}
// "2 slices 30+ cheese (40 g)" × 1.5 → "3 slices 30+ cheese (60 g)". Without a number it gets "1½× " in front.
const sbNum = n => { const w = Math.floor(n), h = n - w >= .25 && n - w < .75 ? '½' : ''; const r = n - w >= .75 ? w + 1 : w; return h ? (w ? w + h : h) : String(r); };
function sbScale(t, f) {
  if (f === 1) return t; let hit = false;
  let o = t.replace(/(\d+(?:[.,]\d+)?)(\s?(?:g|ml)\b)/g, (_, n, u) => { hit = true; return Math.round(parseFloat(n.replace(',', '.')) * f) + u; });
  if (!/^\d+(?:[.,]\d+)?\s?(?:g|ml)\b/.test(t)) o = o.replace(/^(\d+)(?=\s)/, n => { hit = true; return sbNum(Number(n) * f); });
  return hit ? o : `${sbNum(f)}× ${t}`;
}
// Grams: "20 g light cream cheese" has 20 g up front (a loose amount you can type); "2 slices bread (70 g)" is counted in pieces.
const sbLeadG = t => { const m = /^(\d+(?:[.,]\d+)?)\s?(g|ml)\b/.exec(t || ''); return m ? [parseFloat(m[1].replace(',', '.')), m[2]] : null; };
const sbAnyG = t => { const m = /(\d+(?:[.,]\d+)?)\s?(g|ml)\b/.exec(t || ''); return m ? [parseFloat(m[1].replace(',', '.')), m[2]] : null; };
// An exchange keeps the weight of what it replaces: 20 g cream cheese ⇄ cottage cheese gives 20 g cottage cheese.
function sbMatch(old, x) {
  const og = old && sbAnyG(old.t), xg = sbLeadG(x.t);
  if (!og || !xg || !xg[0] || og[0] === xg[0]) return x;
  const f = og[0] / xg[0];
  return { ...x, t: sbScale(x.t, f), kcal: Math.round(x.kcal * f), t0: x.t, k0: x.kcal, f };
}
function sbRange(kind, total) { const K = SB_KINDS[kind]; return total < K.lo ? ['light', K.lo - total] : total > K.hi ? ['heavy', total - K.hi] : ['ok', 0]; }
const sbOk = (kind, n) => { const [s] = sbRange(kind, n); return s === 'ok' ? '✓' : '⚠️'; };
function sbEditSheet() {
  const S = sheet, kind = S.mk, K = SB_KINDS[kind], base = sbBase(kind, S.id), total = sbSum(S.parts), [st, by] = sbRange(kind, total), dirty = !sbSame(S.parts, S.start);
  if (!base) return ['', '', ''];
  let h = `<div class="sb-ed-total ${st}"><span>${dirty ? `Was ${S.was} →` : 'Now'}</span> <b>${total} kcal</b> <small>${st === 'ok' ? `✓ within ${K.lo}–${K.hi}` : st === 'light' ? `⚠️ ${by} kcal too light` : `⚠️ ${by} kcal too heavy`}</small></div>`;
  if (S.pick) {
    const i = S.pick.i, old = i != null ? S.parts[i] : null, after = x => total - (old ? old.kcal : 0) + x;
    h += `<p class="sb-ed-q">${old ? `Exchange <b>${esc(old.t)}</b> (${old.kcal} kcal) for:` : 'Add:'}</p>
      <div class="sb-filter">${Object.entries(SB_ROLE).map(([g, [e, l]]) => `<button class="chip ${g === S.g ? 'on' : ''}" data-act="sb-ed-g" data-v="${g}">${e} ${esc(l.split(':')[0])}</button>`).join('')}</div>
      ${old && sbAnyG(old.t) ? `<p class="muted sb-note">Loose products come in the same amount, ${sbAnyG(old.t).join(' ')}. You can change the grams afterwards.</p>` : ''}
      <ul class="sb-ed-lib">${SB_LIB.map((x0, n) => [sbMatch(old, { t: x0.t, kcal: x0.kcal }), n, x0]).filter(([, , x0]) => x0.g === S.g && !sbBlockedText(x0.t)).map(([x, n]) => { const a = after(x.kcal);
        return `<li><button data-act="sb-ed-use" data-v="${n}"><span>${esc(x.t)}</span><small>${x.kcal} kcal · ${old ? (x.kcal >= old.kcal ? '+' : '−') + Math.abs(x.kcal - old.kcal) : '+' + x.kcal}</small><b>→ ${a} ${sbOk(kind, a)}</b></button></li>`; }).join('')}</ul>
      <p class="sb-ed-q">Or something of your own:</p>
      <div class="inline sb-ed-own"><input class="input" id="sb-own-t" maxlength="60" placeholder="What, e.g. 1 slice ontbijtkoek"><input class="input" id="sb-own-k" type="number" inputmode="numeric" min="0" max="2000" placeholder="kcal"><button class="btn" data-act="sb-ed-own">Use</button></div>
      <div class="btn-row"><button class="btn sm soft" data-act="sb-ed-back">‹ Back</button></div>`;
  } else {
    h += `<ul class="sb-ed-parts">${S.parts.map((x, i) => `<li><span title="${esc(SB_ROLE[x.role][1])}">${SB_ROLE[x.role][0]}</span><b>${esc(x.t)}</b><small>${x.kcal} kcal</small>
      <span class="sb-ed-ctl">${sbLeadG(x.t) ? `<label class="sb-ed-gr"><input type="number" inputmode="numeric" min="1" max="2000" step="5" value="${Math.round(sbLeadG(x.t)[0])}" data-ed-g="${i}" aria-label="How many ${sbLeadG(x.t)[1]} of ${esc(x.t.replace(/^\S+\s?(g|ml)\s/, ''))}"><span>${sbLeadG(x.t)[1]}</span></label>` : `<span class="sb-ed-amt"><button class="sb-ed-b" data-act="sb-ed-amt" data-i="${i}" data-v="-1" aria-label="Less ${esc(x.t)}">−½</button><button class="sb-ed-b" data-act="sb-ed-amt" data-i="${i}" data-v="1" aria-label="More ${esc(x.t)}">＋½</button></span>`}<button class="sb-ed-b" data-act="sb-ed-swap" data-i="${i}" aria-label="Exchange ${esc(x.t)}">⇄</button><button class="sb-ed-b" data-act="sb-ed-del" data-i="${i}" aria-label="Remove ${esc(x.t)}">−</button></span></li>`).join('')}</ul>
      <div class="btn-row"><button class="btn sm" data-act="sb-ed-add">＋ Add something</button>${dirty ? '<button class="btn sm soft" data-act="sb-ed-undo">Undo my changes</button>' : ''}</div>`;
    // Help to get back in range: top-ups when it's too light, lighter exchanges when it's too heavy.
    if (st === 'light') { const top = SB_LIB.map((x, n) => [x, n]).filter(([x]) => (kind === 'snack' ? 'pf' : 'pft').includes(x.g) && x.kcal >= by && x.kcal <= by + 70).sort((a, b) => a[0].kcal - b[0].kcal).slice(0, 4);
      if (top.length) h += `<p class="sb-ed-q">To get it back in range, add for example:</p><div class="sb-ed-sug">${top.map(([x, n]) => `<button class="chip" data-act="sb-ed-use-add" data-v="${n}">＋ ${esc(x.t)} <small>→ ${total + x.kcal}</small></button>`).join('')}</div>`; }
    if (st === 'heavy') { const sw = []; S.parts.forEach((p, i) => { const alt = SB_LIB.map((x, n) => [x, n]).filter(([x]) => x.g === p.role && x.kcal <= p.kcal - by && x.t !== p.t).sort((a, b) => b[0].kcal - a[0].kcal)[0]; if (alt) sw.push([i, alt]); });
      h += `<p class="sb-ed-q">To get it back in range, remove something or exchange it for something lighter${sw.length ? ', for example:' : '.'}</p>${sw.length ? `<div class="sb-ed-sug">${sw.slice(0, 3).map(([i, [x, n]]) => `<button class="chip" data-act="sb-ed-use-swap" data-i="${i}" data-v="${n}">${esc(S.parts[i].t)} ⇄ ${esc(x.t)} <small>→ ${total - S.parts[i].kcal + x.kcal}</small></button>`).join('')}</div>` : ''}`; }
    if (st !== 'ok' && dirty) h += '<p class="muted sb-note">You can still save it like this.</p>';
  }
  const dayName = S.day ? sbDayName(S.day) : '';
  let foot = '';
  if (!S.pick) {
    if (dirty) foot = `${S.day ? `<button class="btn primary" data-act="sb-ed-save" data-v="day">Only for ${esc(dayName)}</button>` : ''}<button class="btn ${S.day ? '' : 'primary'}" data-act="sb-ed-save" data-v="always">Always</button><button class="btn soft" data-act="close">Cancel</button>`;
    else foot = `${S.edited ? `<button class="btn soft" data-act="sb-ed-reset">↩ Back to the original${S.edited === 'day' ? ` for ${esc(dayName)}` : ''}</button>` : ''}<button class="btn" data-act="close">Close</button>`;
  }
  const note = !S.pick && dirty ? `<p class="muted sb-note">${S.day ? `<b>Only for ${esc(dayName)}</b> changes just that day (and plans it). ` : ''}<b>Always</b> changes ${esc(base.n)} from today on; days that are already past stay as they were.</p>` : '';
  return [`✏️ ${base.e} ${esc(base.n)}`, h + note, foot];
}
// Before an "always" change, past days keep the version they had.
function sbKeepPast(kind, id) {
  const tk = keyOf(today()), S = sb();
  for (const [k, v] of Object.entries(S.plan[kind])) if (v === id && k < tk && !S.dayEdit[kind + ':' + k]) { const b = sbItem(kind, id); S.dayEdit[kind + ':' + k] = { id, parts: b.parts.map(x => ({ ...x })) }; }
}
function sbEditSave(how) {
  const S = sheet, kind = S.mk, base = sbBase(kind, S.id), parts = S.parts.map(x => ({ role: x.role, t: x.t, kcal: x.kcal, buy: x.buy || [], r: x.r || null })), D = sb();
  if (how === 'day') { D.dayEdit[kind + ':' + S.day] = { id: S.id, parts }; D.plan[kind][S.day] = S.id; }
  else { sbKeepPast(kind, S.id); if (sbSame(parts, base.parts)) delete D.custom[kind][S.id]; else D.custom[kind][S.id] = parts;
    if (S.day && D.dayEdit[kind + ':' + S.day] && D.dayEdit[kind + ':' + S.day].id === S.id) delete D.dayEdit[kind + ':' + S.day]; }
  closeSheet(); save(); render();
  toast(`✏️ ${base.n}: ${how === 'day' ? `changed for ${sbDayName(S.day)}` : 'changed from today on'} (${sbSum(parts)} kcal)`);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="sb-ed"], [data-act="sb-edit"]'); if (!t) return;
  const S = sheet, v = t.dataset.v, i = t.dataset.i != null ? Number(t.dataset.i) : null, lib = n => { const x = SB_LIB[Number(n)]; return x && { role: x.g, t: x.t, kcal: x.kcal, buy: [...x.buy], r: null }; };
  switch (t.dataset.act) {
    case 'sb-edit': sbEditOpen(t.dataset.kind, v, t.dataset.k || null); return;
    case 'sb-ed-swap': S.pick = { i }; S.g = S.parts[i].role; break;
    case 'sb-ed-add': S.pick = { i: null }; S.g = 'f'; break;
    case 'sb-ed-del': S.parts.splice(i, 1); break;
    case 'sb-ed-amt': { const x = S.parts[i]; if (!x) break; if (x.t0 == null) { x.t0 = x.t; x.k0 = x.kcal; x.f = 1; }
      const f = Math.max(.5, Math.min(4, (x.f || 1) + Number(v) * .5)); if (f === x.f) { toast(Number(v) < 0 ? 'Half is the least. Remove it with − instead.' : 'That\'s the most.'); return; }
      x.f = f; x.t = sbScale(x.t0, f); x.kcal = Math.round(x.k0 * f); break; }
    case 'sb-ed-g': S.g = v; break;
    case 'sb-ed-back': S.pick = null; break;
    case 'sb-ed-use': { const x = lib(v); if (!x) break; if (S.pick && S.pick.i != null) S.parts[S.pick.i] = sbMatch(S.parts[S.pick.i], x); else S.parts.push(x); S.pick = null; break; }
    case 'sb-ed-use-add': { const x = lib(v); if (x) S.parts.push(x); break; }
    case 'sb-ed-use-swap': { const x = lib(v); if (x) S.parts[i] = sbMatch(S.parts[i], x); break; }
    case 'sb-ed-own': { const tt = str(($('#sb-own-t') || {}).value, 60), k = clampInt(($('#sb-own-k') || {}).value, 0, 2000);
      if (!tt || k == null) { toast('Fill in what it is and how many kcal.'); return; }
      const x = { role: S.g, t: tt, kcal: k, buy: [tt], r: null }; if (S.pick && S.pick.i != null) S.parts[S.pick.i] = x; else S.parts.push(x); S.pick = null; break; }
    case 'sb-ed-undo': S.parts = S.start.map(x => ({ ...x })); break;
    case 'sb-ed-save': sbEditSave(v); return;
    case 'sb-ed-reset': { const D = sb(), kind = S.mk;
      if (S.edited === 'day') delete D.dayEdit[kind + ':' + S.day]; else { sbKeepPast(kind, S.id); delete D.custom[kind][S.id]; }
      closeSheet(); save(); render(); toast('↩ Back to the original'); return; }
    default: return;
  }
  renderSheet();
});

// Typing grams: the kcal follow (from the amount the item started with).
document.addEventListener('change', e => {
  const el = e.target.closest('[data-ed-g]'); if (!el || !sheet || sheet.kind !== 'sb-edit') return;
  const x = sheet.parts[Number(el.dataset.edG)]; if (!x) return;
  if (x.t0 == null) { x.t0 = x.t; x.k0 = x.kcal; x.f = 1; }
  const g0 = sbLeadG(x.t0), n = Math.max(1, Math.min(2000, Math.round(Number(el.value) || 0)));
  if (!g0 || !n) return;
  x.f = n / g0[0]; x.t = x.f === 1 ? x.t0 : sbScale(x.t0, x.f).replace(/^\d+/, String(n)); x.kcal = Math.round(x.k0 * x.f); renderSheet();
});

/* ---------- Plan my week: breakfasts, lunches and snack boxes in one go ---------- */
// Step 0 the prep style, then one step per kind, then the shopping and prep schedule.
const SB_WSTEPS = ['start', 'breakfast', 'lunch', 'snack', 'dinner', 'done'];
function sbWeekOpen(sun) {
  const d = today(), s = sun || keyOf(d.getDay() >= 5 ? addDays(sbSunday(d), 7) : sbSunday(d)); // from Friday on: next week
  if (sheet) closeSheet(); openSheet({ kind: 'sb-week', sun: s, step: 0, day: keyOf(addDays(parseKey(s), 1)) });
}
const sbWkKeys = sun => Array.from({ length: 7 }, (_, i) => keyOf(addDays(parseKey(sun), i)));
// How well an option suits a week prepped on Sunday: keeps until Friday, freezes, or needs a second moment.
const sbWkMatch = (kind, b, v) => v === 'all' || (v === 'wp' ? b.wp : v === 'frz' ? b.frz : v === 'nc' ? b.nc : v === 'fav' ? sbLike(kind, b.id) > 0 : b.cat === v);
function sbFit(kind, b, style) {
  if (kind === 'dinner') return b.frz ? [2, '🧊 freezes well: cook 2 batches?'] : [1, `cooked fresh · ⏱ ${b.min} min`];
  const keep = sbKeepDays(b);
  if (keep >= 5) return [3, '✓ keeps until Friday'];
  if (style === 'freeze' && b.frz) return [2, '🧊 freezes well'];
  if (style === 'wed' && keep >= 2) return [2, `✓ keeps ${keep} days: Sunday + Wednesday`];
  if (b.frz) return [1, `🧊 freezes well · keeps ${keep} days`];
  return [0, `keeps ${keep} day${keep > 1 ? 's' : ''}: made the evening before`];
}
function sbWeekSheet() {
  const S = sheet, D = sb(), keys = sbWkKeys(S.sun), tk = keyOf(today()), step = SB_WSTEPS[S.step], style = sbStyleOf(S.sun);
  const range = `${dfmt(parseKey(keys[0]), { day: 'numeric', month: 'short' })} – ${dfmt(parseKey(keys[6]), { day: 'numeric', month: 'short' })}`;
  const dots = `<div class="sb-wdots">${SB_WSTEPS.map((x, i) => `<button class="${i === S.step ? 'on' : i < S.step ? 'past' : ''}" data-act="sb-wk-go" data-v="${i}" aria-label="Step ${i + 1}">${['⚙️', '🍳', '🥗', '🧺', '🍽️', '✓'][i]}</button>`).join('')}</div>`;
  let h = dots, foot = '';
  const nav = (back, next, nextL) => `${back ? '<button class="btn soft" data-act="sb-wk-go" data-v="' + (S.step - 1) + '">‹ Back</button>' : ''}<button class="btn primary" data-act="sb-wk-go" data-v="${S.step + 1}">${nextL || 'Next ›'}</button>`;
  if (step === 'start') {
    const prevSun = keyOf(addDays(parseKey(S.sun), -7)), had = SB_KIND_IDS.some(kind => sbWkKeys(prevSun).some(k => D.plan[kind][k]));
    h += `<p class="sb-ed-q">Week of <b>${esc(range)}</b></p>
      <div class="sb-wnav"><button class="btn sm soft" data-act="sb-wk-sun" data-v="-7">‹ Week before</button><button class="btn sm soft" data-act="sb-wk-sun" data-v="7">Week after ›</button></div>
      <p class="sb-ed-q">How do you want to prep this week?</p>
      <div class="sb-wstyle">${[['freeze', '🧊 Sunday + freezer', 'Make everything on Sunday. What doesn\'t keep until its day goes in the freezer, and comes out the evening before.'], ['wed', '📅 Sunday + Wednesday evening', 'Make Monday to Wednesday on Sunday, and Thursday and Friday on Wednesday evening.']].map(([v, t, d]) => `<button class="${style === v ? 'on' : ''}" data-act="sb-wk-style" data-v="${v}" aria-pressed="${style === v}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>
      <p class="muted sb-note">Planned all of Monday to Friday? Then breakfasts are made while you make Sunday breakfast, lunches with Sunday lunch, and snack boxes on Sunday evening at ${esc(sbEve())}. Weekend food is made on the spot. Only a few days planned? Then it's made the evening before, at ${esc(sbEve())}.</p>
      <label class="sb-weve">Prep time in the evening <input class="input" type="time" id="sb-eve" value="${esc(sbEve())}" data-act="sb-wk-eve"></label>
      <div class="btn-row">${had ? '<button class="btn sm" data-act="sb-wk-same">↻ Same as last week</button>' : ''}<button class="btn sm" data-act="sb-wk-fill" data-v="all">🎲 Fill it all for me</button></div>`;
    foot = nav(false, true, 'Start ›');
  } else if (step === 'done') {
    const sched = sbSchedule().filter(g => g.eat.some(k => keys.includes(k))), need = sbShopNeed(keys.filter(k => SB_KIND_IDS.some(kd => D.plan[kd][k]))), wkShop = shopWeek(keys.filter(k => SB_KIND_IDS.some(kd => D.plan[kd][k]))).list;
    const cnt = SB_KIND_IDS.map(kind => [kind, keys.filter(k => D.plan[kind][k]).length]);
    h += `<p class="sb-ed-q">Your week of ${esc(range)}</p><ul class="sb-wsum">${cnt.map(([kind, n]) => `<li>${SB_KINDS[kind].ico} ${esc(SB_KINDS[kind].l)}: <b>${n ? `${n} day${n > 1 ? 's' : ''}` : 'nothing yet'}</b>${kind === 'dinner' ? (n ? ' · cooked on the day, for 4' : '') : sbWeekPlanned(kind, S.sun) ? ' · made on Sunday' : n ? ' · made the evening before' : ''}</li>`).join('')}</ul>
      <h3 class="sb-h3">🗓️ When you prep</h3>${sched.length ? `<ul class="fx-list">${sched.map(g => `<li class="fx-td sb-trow"><span class="sb-at">${esc(dfmt(parseKey(g.day), { weekday: 'short' }))}<br>${g.at || 'now'}</span><span class="sb-tt"><b>${esc(g.ico)} ${esc(g.t)}</b>${g.sub ? `<small>${esc(g.sub)}</small>` : ''}</span></li>`).join('')}</ul>` : '<p class="muted">Nothing to prep yet.</p>'}
      <h3 class="sb-h3">🛒 Shopping (${wkShop.length})</h3><details class="sb-shop"><summary>Show the list</summary>${shopGroups(wkShop).map(([s, l]) => `<h4 class="shop-sec">${s[1]} ${esc(s[2])}</h4><ul>${l.map(i => `<li>${esc(i.name)}${i.amt ? ` <em class="shop-amt">${esc(i.amt)}</em>` : ''}</li>`).join('')}</ul>`).join('')}</details>
      <div class="btn-row"><button class="btn sm" data-act="sb-wk-shop">🛒 Add to my shopping list</button><button class="btn sm" data-act="mp-pr-open" data-v="${esc(S.sun)}">🖨️ Print the week</button><button class="btn sm" data-act="sb-ics">📅 Add prep moments to my calendar</button></div>
      <p class="muted sb-note">You get a heads-up ${(typeof fx === 'function' && fx().set.warn) || 10} minutes before each prep moment while Rhythm is open, and they show up in Today's food and on the Plan tab.</p>`;
    foot = `<button class="btn soft" data-act="sb-wk-go" data-v="${S.step - 1}">‹ Back</button><button class="btn primary" data-act="close">✓ Done</button>`;
  } else {
    const kind = step, K = SB_KINDS[kind], P = D.plan[kind], day = keys.includes(S.day) ? S.day : keys[1];
    const okAll = K.list.map(b => sbItem(kind, b.id)).filter(b => sbOkToSuggest(kind, b));
    // Filter chips: the categories of this kind, plus what fits it (keeps a week, freezes well) and your 👍.
    const fl = [['all', 'All'], ...K.cats, ...(kind === 'snack' ? [['wp', '📦 Keeps a week']] : kind === 'dinner' ? [['frz', '🧊 Freezes well']] : [['nc', '🚫🍳 No cooking']]), ['fav', '👍 Favourites']]
      .map(([v, l]) => [v, l, okAll.filter(b => sbWkMatch(kind, b, v)).length]).filter(([v, , n]) => v === 'all' || n);
    S.cat = S.cat || {}; const cf = fl.some(x => x[0] === S.cat[kind]) ? S.cat[kind] : 'all';
    const opts = okAll.filter(b => sbWkMatch(kind, b, cf)).map(b => [b, sbFit(kind, b, style)]).sort((a, b) => sbLike(kind, b[0].id) - sbLike(kind, a[0].id) || b[1][0] - a[1][0]);
    h += `<p class="sb-ed-q">${K.ico} ${esc(K.l)} for ${esc(range)}</p>
      <div class="sb-week">${keys.map(k => { const b = sbItem(kind, P[k]); return `<button class="sb-day ${k === day ? 'on' : ''} ${k < tk ? 'past' : ''}" data-act="sb-wk-day" data-v="${k}" aria-pressed="${k === day}"><small>${esc(dfmt(parseKey(k), { weekday: 'short' }))}</small><span>${b ? b.e : '＋'}</span></button>`; }).join('')}</div>
      <p class="sb-for"><b>${esc(sbCap(dfmt(parseKey(day), { weekday: 'long' })))}:</b> ${P[day] ? `${sbItem(kind, P[day]).e} ${esc(sbItem(kind, P[day]).n)} <button class="btn sm soft" data-act="sb-wk-pick" data-v="">Remove</button>` : '<span class="muted">nothing yet</span>'}</p>
      ${kind === 'dinner' ? sbDinnerOpts(day) : ''}
      <div class="btn-row"><button class="btn sm" data-act="sb-wk-fill" data-v="${kind}">🎲 Fill the empty days</button>${keys.some(k => P[k]) ? '<button class="btn sm soft" data-act="sb-wk-clear">Clear</button>' : ''}</div>
      <p class="muted sb-note">${kind === 'dinner' ? 'Dinner is cooked on the day, for 4. Dinners that freeze well come first: cook 2 batches and take the second from the freezer on a busy day' : `${sbWeekPlanned(kind, S.sun) ? '✓ Monday to Friday planned: made on Sunday.' : 'Tip: plan Monday to Friday to prep it all on Sunday.'} Best fits for a Sunday prep come first`}${D.like && Object.keys(D.like).length ? ', after your 👍' : ''}.</p>
      <div class="sb-filter sb-wfilter" role="group" aria-label="Show">${fl.map(([v, l, n]) => `<button class="chip ${v === cf ? 'on' : ''}" data-act="sb-wk-cat" data-v="${v}" aria-pressed="${v === cf}">${l} <small>${n}</small></button>`).join('')}</div>
      <ul class="sb-wopts">${opts.map(([b, [fs, fl]]) => `<li class="${P[day] === b.id ? 'on' : ''}"><div><b>${b.e} ${esc(b.n)}</b><small>≈ ${b.kcal} kcal · <span class="sb-fit f${fs}">${esc(fl)}</span>${sbLike(kind, b.id) > 0 ? ' · 👍' : ''}</small><small class="muted">${b.parts.map(x => esc(x.t)).join(' · ')}</small></div>
        <span class="sb-wbtn"><button class="btn sm ${P[day] === b.id ? 'soft' : 'primary'}" data-act="sb-wk-pick" data-v="${b.id}">${esc(dfmt(parseKey(day), { weekday: 'short' }))}</button>${kind === 'dinner' ? (sbStockFree(b.id) > 0 ? `<small class="sb-fit f2">🧊 ${sbStockFree(b.id)} in freezer</small>` : '') : `<button class="btn sm" data-act="sb-wk-pick5" data-v="${b.id}">Mon–Fri</button>`}</span></li>`).join('')}</ul>`;
    foot = nav(true, true);
  }
  return [`🗓️ Plan my week`, h, foot];
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="sb-wk-"]'); if (!t || !sheet || sheet.kind !== 'sb-week') return;
  const S = sheet, D = sb(), v = t.dataset.v, keys = sbWkKeys(S.sun), kind = SB_WSTEPS[S.step], tk = keyOf(today());
  const undoOf = was => ({ label: 'Undo', fn: () => { SB_KIND_IDS.forEach(kd => { const P = sb().plan[kd]; keys.forEach(k => delete P[k]); Object.entries(was[kd]).forEach(([k, id]) => { P[k] = id; }); }); save(); render(); if (sheet && sheet.kind === 'sb-week') renderSheet(); } });
  const snap = () => Object.fromEntries(SB_KIND_IDS.map(kd => [kd, Object.fromEntries(keys.filter(k => D.plan[kd][k]).map(k => [k, D.plan[kd][k]]))]));
  const fill = kd => { const P = D.plan[kd], open = keys.filter(k => k >= tk && !P[k]);
    if (kd === 'dinner') { sbSuggest(kd, open.length, { used: keys.map(k => P[k]).filter(Boolean) }).forEach((id, i) => { if (id) P[open[i]] = id; }); return open.length; }
    const wk = [1, 2, 3, 4, 5].map(i => keys[i]).filter(k => open.includes(k)), we = open.filter(k => !wk.includes(k)), st = sbStyleOf(S.sun);
    // One option for Monday to Friday (fewer prep moments), chosen from what keeps or freezes; different ones at the weekend.
    const [main] = sbSuggest(kd, 1, { rank: b => sbFit(kd, b, st)[0] * 10 + (b.wp ? 1 : 0), fit: b => sbFit(kd, b, st)[0] >= 2 });
    wk.forEach(k => { if (main) P[k] = main; }); sbSuggest(kd, we.length, { used: [main] }).forEach((id, i) => { if (id) P[we[i]] = id; }); return open.length; };
  switch (t.dataset.act) {
    case 'sb-wk-go': { const n = Number(v); if (n >= SB_WSTEPS.length) { closeSheet(); render(); return; } S.step = Math.max(0, n); break; }
    case 'sb-wk-sun': S.sun = keyOf(addDays(parseKey(S.sun), Number(v))); S.day = keyOf(addDays(parseKey(S.sun), 1)); break;
    case 'sb-wk-style': D.wkStyle[S.sun] = v; D.set.style = v; save(); break;
    case 'sb-wk-eve': return;
    case 'sb-wk-day': S.day = v; break;
    case 'sb-wk-cat': S.cat = S.cat || {}; S.cat[kind] = v; renderSheet(); { const l = document.querySelector('.sb-wopts'); if (l) l.scrollIntoView({ block: 'nearest' }); } return;
    case 'sb-wk-pick': { const P = D.plan[kind]; if (kind === 'dinner' && P[S.day] !== v) { delete D.fromFrz[S.day]; delete D.batch[S.day]; } if (v && P[S.day] !== v) P[S.day] = v; else delete P[S.day]; save();
      const i = keys.indexOf(S.day); if (v && i < 6 && !P[keys[i + 1]]) S.day = keys[i + 1]; break; }
    case 'sb-wk-pick5': { const P = D.plan[kind]; [1, 2, 3, 4, 5].forEach(i => { P[keys[i]] = v; }); save(); S.day = keys[6]; toast(`${sbItem(kind, v).e} Monday to Friday: ${sbItem(kind, v).n}`); break; }
    case 'sb-wk-clear': { const was = snap(); keys.forEach(k => delete D.plan[kind][k]); save(); toast('Cleared', undoOf(was)); break; }
    case 'sb-wk-fill': { const was = snap(); let n = 0; for (const kd of v === 'all' ? SB_KIND_IDS : [v]) n += fill(kd); save(); toast(n ? '🎲 Filled. Change anything you like.' : 'Everything is already planned.', n ? undoOf(was) : null); if (v === 'all' && n) S.step = SB_WSTEPS.length - 1; break; }
    case 'sb-wk-same': { const was = snap(); let n = 0; for (const kd of SB_KIND_IDS) keys.forEach(k => { const id = D.plan[kd][keyOf(addDays(parseKey(k), -7))]; if (id && sbBase(kd, id) && k >= tk) { D.plan[kd][k] = id; n++; } });
      if (!D.wkStyle[S.sun]) { const ps = D.wkStyle[keyOf(addDays(parseKey(S.sun), -7))]; if (ps) D.wkStyle[S.sun] = ps; }
      save(); toast(n ? `↻ Copied ${plural(n, 'meal')} from last week` : 'Nothing to copy.', n ? undoOf(was) : null); if (n) S.step = SB_WSTEPS.length - 1; break; }
    case 'sb-wk-shop': { const [n, u] = shopAddWeek(keys.filter(k => SB_KIND_IDS.some(kd => D.plan[kd][k])));
      toast(n || u ? `🛒 ${[n ? plural(n, 'item') + ' added' : '', u ? plural(u, 'amount') + ' updated' : ''].filter(Boolean).join(', ')} on your shopping list` : 'Everything is already on your shopping list.'); break; }
    default: return;
  }
  render(); renderSheet();
});
document.addEventListener('change', e => { if (e.target.id !== 'sb-eve' || !isHM(e.target.value)) return; sb().set.eve = e.target.value; save(); toast(`🕖 Prep evenings at ${e.target.value}`); });
