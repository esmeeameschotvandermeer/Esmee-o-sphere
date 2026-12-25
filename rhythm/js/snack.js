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
  ['eggs-crunch', '🥚', 'Eggs & Wasa', true, 'salty', ['2 boiled eggs, sliced on the Wasa', 155, ['Ready-boiled eggs']], ['2 Wasa with light cream cheese & cucumber', 105, [WASA, 'Light cream cheese', 'Cucumber']], ['15 g pretzels', 60, ['Pretzels']]],
  ['skyr-wafel', '🧇', 'Skyr & stroopwafel', true, 'sweet', ['Skyr cup (150 g)', 95, ['Skyr cups']], ['1 pear', 90, ['Pears']], ['1 stroopwafel', 130, ['Stroopwafels']]],
  ['cottage-choc', '🧀', 'Cottage cheese & dark chocolate', true, 'sweet', ['Cottage cheese (200 g tub), on the Wasa', 190, ['Cottage cheese 200 g']], ['2 Wasa + cherry tomatoes', 90, ['Cherry tomatoes', WASA]], ['15 g dark chocolate', 80, ['Dark chocolate 70%']]],
  ['pudding-drop', '🍬', 'Pudding & liquorice', true, 'sweet', ['High-protein pudding (200 g)', 150, ['High-protein pudding']], ['2 mandarins', 70, ['Mandarins']], ['30 g liquorice (drop)', 100, ['Liquorice (drop)']]],
  ['skyr-crisps', '🥔', 'Skyr & crisps', true, 'salty', ['Skyr cup (150 g)', 95, ['Skyr cups']], ['1 apple', 85, ['Apples']], ['25 g oven-baked crisps', 110, ['Oven-baked crisps']], ['1 tsp honey on the skyr', 21, ['Honey']]],
  ['eggs-choc', '🍫', 'Eggs, pear & chocolate', true, 'sweet', ['2 boiled eggs', 155, ['Ready-boiled eggs']], ['1 pear', 90, ['Pears']], ['20 g dark chocolate', 110, ['Dark chocolate 70%']]],
  ['drink-kitkat', '🥤', 'Protein drink & KitKat', true, 'sweet', ['High-protein drink (250 ml)', 165, ['High-protein drink']], ['1 apple', 85, ['Apples']], ['KitKat 2-finger', 105, ['KitKat 2-finger']]],
  ['jerky-nuts', '🥩', 'Jerky & pistachios', true, 'salty', ['Beef jerky (25 g) + Babybel Light', 115, ['Beef jerky', 'Babybel Light']], ['2 kiwis', 90, ['Kiwis']], ['20 g salted pistachios', 115, ['Salted pistachios']]],
  ['cottage-rye', '🌿', 'Cottage cheese & rye', true, 'salty', ['Cottage cheese (200 g tub), on the rye bread', 190, ['Cottage cheese 200 g']], ['1 slice rye bread + 100 g snack cucumbers', 110, ['Rye bread (roggebrood)', 'Snack cucumbers']], ['Seaweed snack', 25, ['Seaweed snack']]],
  ['mozza', '🍅', 'Mini Italian', false, 'salty', ['Mozzarella light balls (75 g), on the rye bread', 130, ['Mozzarella light mini balls']], ['1 slice rye bread with 1 tsp pesto + cherry tomatoes', 130, ['Rye bread (roggebrood)', 'Pesto', 'Cherry tomatoes']], ['4 TUC crackers', 95, ['TUC crackers']]],
  ['turkey-olives', '🫒', 'Turkey & olives', false, 'salty', ['100 g turkey breast slices, on the Wasa', 100, ['Turkey breast slices']], ['3 Wasa + snack peppers', 135, [WASA, 'Snack peppers']], ['50 g olives', 70, ['Olives']], ['1 tsp pesto on the Wasa', 30, ['Pesto']]],
  ['quark-lotus', '🫐', 'Quark & Lotus', false, 'sweet', ['250 g low-fat quark', 140, ['Low-fat quark (magere kwark)']], ['125 g blueberries', 70, ['Blueberries']], ['2 Lotus biscuits', 75, ['Lotus Biscoff']], ['1 tsp honey', 21, ['Honey']]],
  ['edamame', '🫛', 'Edamame & sweets', false, 'sweet', ['150 g edamame (thawed)', 190, ['Frozen shelled edamame']], ['2 mandarins', 70, ['Mandarins']], ['Mini bag of sweets', 70, ['Mini bags of sweets']]],
  ['chicken-hummus', '🍗', 'Chicken & hummus', false, 'salty', ['100 g grilled chicken pieces', 140, ['Grilled chicken pieces']], ['100 g sugar snaps + 30 g hummus', 125, ['Sugar snap peas', 'Hummus']], ['20 g salted sticks (zoute stengels)', 75, ['Salted sticks (zoute stengels)']]],
  ['tuna-mix', '🐟', 'Tuna & Japanese mix', true, 'salty', ['Small can of tuna in water, on the Wasa', 110, ['Tuna in water, small cans']], ['2 Wasa + cherry tomatoes', 90, ['Cherry tomatoes', WASA]], ['25 g Japanese mix (Japanse mix)', 120, ['Japanese mix (Japanse mix)']], ['1 tsp light mayonnaise with the tuna', 15, ['Light mayonnaise']]],
  ['dutch', '🇳🇱', 'Dutch classic', true, 'sweet', ['2 slices 30+ cheese, on the rye bread', 110, ['30+ cheese slices']], ['1 slice rye bread + 1 apple', 165, ['Rye bread (roggebrood)', 'Apples']], ['1 slice ontbijtkoek', 80, ['Ontbijtkoek']]],
  ['yog-cookies', '🍪', 'Protein yoghurt & cookies', false, 'sweet', ['High-protein yoghurt cup', 140, ['High-protein yoghurt cups']], ['2 banana-oat cookies', 120, null, 'bocook'], ['Rice cake with milk chocolate (chocolade rijstwafel)', 85, ['Chocolate rice cakes (chocolade rijstwafels)']]],
  ['eggmuf-bark', '🧁', 'Egg muffins & bark', false, 'sweet', ['2 egg muffins', 210, null, 'eggmuf'], ['100 g snack cucumbers', 30, ['Snack cucumbers']], ['1 piece chocolate bark', 90, null, 'bark']],
  ['bake-trio', '👩‍🍳', 'Homemade trio', false, 'sweet', ['1 no-bake protein bar', 145, null, 'bars'], ['1 baked oat muffin', 105, null, 'oatmuf'], ['1 "Snickers" date', 80, null, 'dates']],
  ['skymuf-pb', '🥜', 'Skyr muffins & PB cookie', false, 'sweet', ['2 skyr protein muffins', 220, null, 'skymuf'], ['2 mandarins', 70, ['Mandarins']], ['1 peanut butter cookie', 75, null, 'pbcook']],
  ['mousse-bark', '🥄', 'Chocolate mousse box', false, 'sweet', ['Cottage cheese mousse (200 g)', 200, null, 'mousse'], ['125 g raspberries', 45, ['Raspberries']], ['1 piece chocolate bark', 90, null, 'bark']],
  ['skyr-muffin', '🥣', 'Skyr, oat muffin & date', false, 'sweet', ['Skyr (200 g)', 127, ['Skyr']], ['1 baked oat muffin', 105, null, 'oatmuf'], ['1 "Snickers" date', 80, null, 'dates']],
  ['eggs-seeds', '🌾', 'Eggs & seed crackers', true, 'sweet', ['2 boiled eggs, sliced on the crackers', 155, ['Ready-boiled eggs']], ['2 seed crackers', 120, null, 'seedcr'], ['2 Lotus biscuits', 75, ['Lotus Biscoff']]],
  ['salty', '🧂', 'The salty one', false, 'salty', ['Beef jerky (25 g) + Babybel Light', 115, ['Beef jerky', 'Babybel Light']], ['1 portion roasted chickpeas', 90, null, 'chick'], ['25 g Japanese mix (Japanse mix)', 120, ['Japanese mix (Japanse mix)']]],
].map(([id, e, n, wp, taste, p, f, s, tp]) => {
  const part = (x, role) => x && { role, t: x[0], kcal: x[1], buy: x[2] || [], r: x[3] || null };
  const parts = [part(p, 'p'), part(f, 'f'), part(s, 's'), part(tp, 't')].filter(Boolean), home = parts.some(x => x.r);
  return { id, e, n, wp, parts, kcal: parts.reduce((a, x) => a + x.kcal, 0), home, cat: home ? 'home' : taste, nc: !home };
});

/* ---------- Breakfasts and lunches ---------- */
// [id, emoji, name, category, no cooking?, keeps, [[ingredient, kcal, shopping name(s), or 0 for a staple]], how]
// Bread and crispbread always come with something on them, and that counts.
const sbRoleOf = t => /pudding|yoghurt|skyr|quark|kwark|cottage|egg|cheese|ham|chicken|kipfilet|turkey|tuna|salmon|jerky|mozzarella|feta|edamame|falafel|lentil|chickpea|beans|chili|frittata|quiche|protein/i.test(t) ? 'p'
  : /jam|honey|syrup|appelstroop|peanut butter|cream cheese|hummus|pesto|mayo|halvarine|butter|salsa|sauce|hagelslag|seeds|walnut|almond|nuts|granola|cocoa|tzatziki|dressing|mustard|oil/i.test(t) ? 't'
  : /chocolate|tony|stroopwafel|liquorice|pretzel|crisps|kitkat|ontbijtkoek|lotus|sweets|sticks|japanese|tuc|olive|seaweed/i.test(t) ? 's' : 'f';
const MP_MEAL = (id, e, n, cat, nc, keeps, ing, how) => {
  const parts = ing.map(([t, kcal, buy]) => ({ role: sbRoleOf(t), t, kcal, buy: buy === 0 ? [] : buy ? [].concat(buy) : [t], r: null }));
  return { id, e, n, cat, nc, keeps, how, parts, kcal: parts.reduce((a, x) => a + x.kcal, 0), wp: false, home: !nc };
};
const BREAD = 'Wholegrain bread (volkoren)';
const PORRIDGE = 'Cook the oats with the milk for 3–4 minutes, stirring. Stir in the rest. Keeps 2 days in the fridge: warm 1–2 minutes in the microwave with a splash of milk.';
const MP_BREAKFAST = [
  // 🍞 Bread
  ['cheese-sw', '🧀', 'Cheese sandwiches & apple', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['Thin layer of halvarine', 30, 'Halvarine'], ['2 slices 30+ cheese', 110, '30+ cheese slices'], ['1 apple', 85, 'Apples']], 'Make the sandwiches the evening before and wrap them. Apple on the side.'],
  ['pbj-sw', '🥜', 'Peanut butter & jam sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['15 g peanut butter', 90, 'Peanut butter'], ['15 g jam', 35, 'Jam'], ['200 ml milk', 92, 'Milk']], 'One slice with peanut butter, one with jam (or both on both). A glass of milk with it.'],
  ['hagel-sw', '🍫', 'Cheese & hagelslag sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['Thin layer of halvarine', 30, 'Halvarine'], ['1 slice 30+ cheese', 55, '30+ cheese slices'], ['10 g chocolate sprinkles (hagelslag)', 40, 'Hagelslag'], ['150 ml milk', 70, 'Milk'], ['1 mandarin', 35, 'Mandarins']], 'One slice with cheese, one with hagelslag. Milk and a mandarin with it.'],
  ['ham-sw', '🥪', 'Ham & cheese sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['Thin layer of halvarine', 30, 'Halvarine'], ['50 g lean ham', 55, 'Lean ham'], ['1 slice 30+ cheese', 55, '30+ cheese slices'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['150 ml milk', 70, 'Milk']], 'Make the sandwiches the evening before and wrap them.'],
  ['egg-sw', '🥚', 'Egg sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['2 boiled eggs, sliced', 156, 'Ready-boiled eggs'], ['10 g light mayonnaise', 30, 'Light mayonnaise'], ['Cress', 5, 'Cress'], ['1 mandarin', 35, 'Mandarins']], 'Ready-boiled eggs from the shop mean no cooking. Slice them onto the bread with a little mayo and cress.'],
  ['kipfilet-sw', '🍗', 'Chicken sandwiches & skyr', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['Thin layer of halvarine', 30, 'Halvarine'], ['50 g chicken breast slices (kipfilet)', 55, 'Chicken breast slices (kipfilet)'], ['Cucumber slices', 10, 'Cucumber'], ['150 g skyr with 1 tsp honey', 116, ['Skyr', 'Honey']]], 'Make the sandwiches the evening before. Skyr in a small tub.'],
  ['krentenbol', '🥯', 'Krentenbol with cheese', 'bread', true, '2 days', [['1 krentenbol', 165, 'Krentenbollen'], ['Thin layer of halvarine', 15, 'Halvarine'], ['1 slice 30+ cheese', 55, '30+ cheese slices'], ['Skyr cup (150 g)', 95, 'Skyr cups'], ['1 apple', 85, 'Apples']], 'Cut the krentenbol open and fill with cheese. Skyr and an apple with it.'],
  ['rye-cheese-jam', '🍓', 'Rye bread with cheese & jam', 'bread', true, '2 days', [['2 slices rye bread', 160, 'Rye bread (roggebrood)'], ['1 slice 30+ cheese', 55, '30+ cheese slices'], ['15 g jam', 35, 'Jam'], ['Skyr cup (150 g)', 95, 'Skyr cups'], ['1 mandarin', 35, 'Mandarins']], 'One slice of rye with cheese, one with jam. Skyr and a mandarin with it.'],
  ['wasa-cottage', '🍐', 'Wasa with cottage cheese & jam', 'bread', true, '2 days (Wasa apart)', [['3 Wasa (knäckebröd)', 105, WASA], ['150 g cottage cheese', 145, 'Cottage cheese'], ['15 g jam', 35, 'Jam'], ['1 pear', 90, 'Pears']], 'Keep the Wasa dry in a bag. Spread cottage cheese and jam on it when you eat, so it stays crunchy.'],
  ['rye-egg', '🥚', 'Rye bread & eggs', 'bread', true, '2 days', [['2 slices rye bread', 160, 'Rye bread (roggebrood)'], ['2 boiled eggs', 156, 'Ready-boiled eggs'], ['30 g light cream cheese', 45, 'Light cream cheese'], ['Cucumber slices', 15, 'Cucumber']], 'Spread the rye with cream cheese, eggs and cucumber on top. Make it the evening before, or in the morning.'],
  ['rye-pb', '🍌', 'Rye bread, peanut butter & banana', 'bread', true, '2 days', [['2 slices rye bread', 160, 'Rye bread (roggebrood)'], ['20 g peanut butter', 120, 'Peanut butter'], ['1 banana', 105, 'Bananas']], 'Spread the rye with peanut butter and wrap it. Take the banana whole and slice it on top when you eat.'],
  ['rye-salmon', '🐟', 'Rye bread & smoked salmon', 'bread', true, '2 days', [['2 slices rye bread', 160, 'Rye bread (roggebrood)'], ['30 g light cream cheese', 45, 'Light cream cheese'], ['50 g smoked salmon', 90, 'Smoked salmon'], ['Cucumber slices', 15, 'Cucumber'], ['1 boiled egg', 78, 'Ready-boiled eggs']], 'Make the rye with cream cheese, salmon and cucumber, wrap it. Egg on the side.'],
  ['cottage-toast', '🍅', 'Cottage cheese & bread', 'bread', true, '2 days (bread apart)', [['2 slices wholegrain bread', 170, BREAD], ['150 g cottage cheese', 145, 'Cottage cheese'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['10 g pumpkin seeds', 55, 'Pumpkin seeds']], 'Cottage cheese with tomatoes and seeds in a tub, bread in a bag. Spread in the morning so the bread stays nice.'],
  ['ham-wrap', '🌯', 'Ham & cheese wrap', 'bread', true, '2 days', [['1 wholegrain wrap', 180, 'Wholegrain wraps'], ['50 g lean ham', 55, 'Lean ham'], ['2 slices 30+ cheese', 110, '30+ cheese slices'], ['20 g light cream cheese', 30, 'Light cream cheese'], ['Lettuce and tomato', 15, ['Lettuce', 'Tomatoes']]], 'Spread the wrap with cream cheese, fill and roll tightly. Wrap in foil.'],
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
  ['egg-muffins', '🧁', 'Egg muffins & cheese sandwich', 'eggs', false, '4 days', [['2 egg muffins', 210, null], ['1 slice wholegrain bread', 85, BREAD], ['1 slice 30+ cheese on the bread', 55, '30+ cheese slices'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes']], 'Bake a batch of egg muffins (see the recipes). Eat cold or warm 30 seconds in the microwave.'],
  ['burrito', '🌯', 'Breakfast burrito', 'eggs', false, '2 days', [['1 wholegrain wrap', 180, 'Wholegrain wraps'], ['2 scrambled eggs', 156, 'Eggs'], ['20 g grated 30+ cheese', 55, '30+ cheese, grated'], ['2 tbsp salsa', 10, 'Salsa']], 'Scramble the eggs, let them cool, roll up in the wrap with cheese and salsa. Wrap in foil. Warm in a pan or microwave, or eat cold.'],
  ['frittata', '🍳', 'Frittata & bread', 'eggs', false, '3 days', [['¼ veggie frittata', 220, null], ['2 slices wholegrain bread', 170, BREAD], ['20 g light cream cheese on the bread', 30, 'Light cream cheese']], 'Bake the frittata (see the recipes), cut into 4. Eat cold or warm.'],
  ['greek-box', '🫒', 'Greek breakfast box', 'eggs', true, '2 days', [['2 boiled eggs', 156, 'Ready-boiled eggs'], ['1 slice rye bread', 80, 'Rye bread (roggebrood)'], ['20 g light cream cheese on the rye', 30, 'Light cream cheese'], ['30 g light feta', 60, 'Light feta'], ['Cucumber and tomato', 35, ['Cucumber', 'Cherry tomatoes']], ['30 g olives', 40, 'Olives']], 'Ready-boiled eggs from the shop mean no cooking. Everything in a box with compartments.'],
  // 🧁 Baked ahead
  ['baked-oats', '🍰', 'Baked oats', 'baked', false, '2 days', [['40 g oats', 150, 'Oats'], ['1 egg', 78, 'Eggs'], ['1 banana', 105, 'Bananas'], ['50 ml milk', 23, 'Milk'], ['50 g blueberries', 28, 'Blueberries']], 'Blend oats, egg, banana, milk and ½ tsp baking powder. Pour into an oven dish, berries on top, bake 25 minutes at 180 °C.'],
  ['pancakes', '🥞', 'Protein pancakes', 'baked', false, '2 days', [['40 g oats', 150, 'Oats'], ['1 egg', 78, 'Eggs'], ['100 g low-fat quark', 57, 'Low-fat quark (magere kwark)'], ['1 banana', 105, 'Bananas'], ['½ tsp oil', 20, 0]], 'Blend everything and bake 4 small pancakes in a pan. Cool, store in a box. Eat cold or warm briefly.'],
  ['oat-muffins', '🫐', 'Oat muffins & skyr', 'baked', false, '5 days', [['2 baked oat muffins', 210, null], ['150 g skyr', 95, 'Skyr'], ['100 g frozen berries', 50, 'Frozen berries'], ['1 tsp honey', 21, 'Honey']], 'Bake a batch of oat muffins (see the recipes). Skyr with berries in a tub.'],
  ['banana-bread', '🍞', 'Banana bread & quark', 'baked', false, '4 days', [['2 slices healthier banana bread', 300, null], ['150 g low-fat quark', 85, 'Low-fat quark (magere kwark)']], 'Bake the banana bread (see the recipes) and cut into 10 slices. Freeze what you won\'t eat within 4 days.'],
  ['skyr-muffins', '🧁', 'Skyr muffins & banana', 'baked', false, '4 days', [['2 skyr protein muffins', 220, null], ['1 banana', 105, 'Bananas'], ['10 g almonds', 60, 'Almonds']], 'Bake a batch of skyr muffins (see the recipes).'],
].map(x => MP_MEAL(...x));
const MP_LUNCH = [
  // 🥪 Bread
  ['cheese-tomato-sw', '🧀', 'Cheese & tomato sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['Thin layer of halvarine', 30, 'Halvarine'], ['2 slices 30+ cheese', 110, '30+ cheese slices'], ['Tomato slices', 15, 'Tomatoes'], ['1 apple', 85, 'Apples']], 'Make the sandwiches the evening before; put the tomato on in the morning, or in a small tub, so the bread stays nice.'],
  ['chicken-pesto-sw', '🍗', 'Chicken & pesto sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['1 tsp pesto', 30, 'Pesto'], ['75 g chicken breast slices (kipfilet)', 80, 'Chicken breast slices (kipfilet)'], ['Rocket and tomato', 15, ['Rocket', 'Tomatoes']], ['1 pear', 90, 'Pears']], 'Spread the bread with pesto, chicken and rocket on top. Pear on the side.'],
  ['ham-mustard-sw', '🥪', 'Ham, cheese & mustard sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['Thin layer of halvarine', 30, 'Halvarine'], ['A little mustard', 5, 'Mustard'], ['50 g lean ham', 55, 'Lean ham'], ['1 slice 30+ cheese', 55, '30+ cheese slices'], ['Lettuce', 5, 'Lettuce'], ['2 mandarins', 70, 'Mandarins']], 'Make the sandwiches the evening before and wrap them.'],
  ['tuna-salad-sw', '🐟', 'Tuna salad sandwiches', 'bread', true, '1 day', [['2 slices wholegrain bread', 170, BREAD], ['60 g tuna salad (tonijnsalade)', 130, 'Tuna salad (tonijnsalade)'], ['Cucumber slices', 10, 'Cucumber'], ['1 apple', 85, 'Apples']], 'Ready-made tuna salad from the chilled shelf. Best made the evening before.'],
  ['hummus-sw', '🥙', 'Hummus & veggie sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['50 g hummus', 135, 'Hummus'], ['Cucumber, tomato and pepper', 30, ['Cucumber', 'Tomatoes', 'Peppers']], ['1 mandarin', 35, 'Mandarins']], 'Spread thickly with hummus, vegetables on top. Wrap tightly.'],
  ['cottage-sw', '🥒', 'Cottage cheese & cucumber sandwiches', 'bread', true, '2 days (bread apart)', [['2 slices wholegrain bread', 170, BREAD], ['150 g cottage cheese', 145, 'Cottage cheese'], ['Cucumber and tomato', 25, ['Cucumber', 'Tomatoes']], ['1 kiwi', 45, 'Kiwis']], 'Cottage cheese in a tub with salt and pepper, bread in a bag. Spread at lunch.'],
  ['appelstroop-sw', '🍎', 'Cheese & apple syrup sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['Thin layer of halvarine', 30, 'Halvarine'], ['2 slices 30+ cheese', 110, '30+ cheese slices'], ['1 tsp apple syrup (appelstroop)', 25, 'Appelstroop'], ['2 mandarins', 70, 'Mandarins']], 'The Dutch classic: cheese with a thin layer of appelstroop on top.'],
  ['wasa-lunch', '🍅', 'Wasa with cottage cheese & ham', 'bread', true, '2 days (Wasa apart)', [['4 Wasa (knäckebröd)', 140, WASA], ['100 g cottage cheese', 95, 'Cottage cheese'], ['50 g lean ham', 55, 'Lean ham'], ['Tomato slices', 15, 'Tomatoes'], ['1 pear', 90, 'Pears']], 'Keep the Wasa dry in a bag. Top two with cottage cheese and tomato, two with ham, when you eat.'],
  ['chicken-avo-sw', '🥑', 'Chicken & avocado sandwiches', 'bread', true, '1 day', [['2 slices wholegrain bread', 170, BREAD], ['40 g avocado, mashed', 65, 'Avocado'], ['50 g chicken breast slices (kipfilet)', 55, 'Chicken breast slices (kipfilet)'], ['Tomato slices', 15, 'Tomatoes'], ['1 apple', 85, 'Apples']], 'Mash the avocado with a drop of lemon so it stays green. Best made the evening before.'],
  ['egg-sandwich', '🥚', 'Egg salad sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['2 boiled eggs, mashed', 156, 'Ready-boiled eggs'], ['15 g light mayonnaise', 45, 'Light mayonnaise'], ['Cress or lettuce', 5, 'Cress']], 'Mash ready-boiled eggs with mayo, salt and pepper. Keep in a tub and fill the bread in the morning.'],
  ['rye-platter', '🧀', 'Rye bread lunch box', 'bread', true, '2 days', [['2 slices rye bread', 160, 'Rye bread (roggebrood)'], ['1 slice 30+ cheese', 55, '30+ cheese slices'], ['50 g lean ham', 55, 'Lean ham'], ['1 boiled egg', 78, 'Ready-boiled eggs'], ['Cucumber and tomato', 30, ['Cucumber', 'Cherry tomatoes']]], 'Everything in a box with compartments; put cheese and ham on the rye at lunch.'],
  ['chickpea-salad', '🥫', 'Smashed chickpea sandwiches', 'bread', true, '2 days', [['2 slices wholegrain bread', 170, BREAD], ['100 g chickpeas, mashed', 120, 'Chickpeas (can)'], ['15 g light mayonnaise', 45, 'Light mayonnaise'], ['Pickles and red onion', 10, ['Pickles (augurk)', 'Red onion']], ['10 g grated 30+ cheese', 25, '30+ cheese, grated'], ['Cucumber slices', 15, 'Cucumber']], 'Mash chickpeas with mayo, chopped pickles and onion, salt and pepper. Keep in a tub and fill the bread in the morning.'],
  // 🌯 Wraps
  ['tuna-wrap', '🐟', 'Tuna wrap', 'wrap', true, '1 day', [['1 wholegrain wrap', 180, 'Wholegrain wraps'], ['Small can of tuna in water', 110, 'Tuna in water, small cans'], ['15 g light mayonnaise', 45, 'Light mayonnaise'], ['50 g sweetcorn', 45, 'Sweetcorn (can)'], ['Lettuce', 5, 'Lettuce']], 'Mix tuna, mayo and corn. Roll up in the wrap with lettuce, wrap in foil. Best made the evening before.'],
  ['greek-wrap', '🌯', 'Greek chicken wrap', 'wrap', true, '2 days', [['1 wholegrain wrap', 180, 'Wholegrain wraps'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['40 g tzatziki', 45, 'Tzatziki'], ['Cucumber and tomato', 20, ['Cucumber', 'Tomatoes']], ['20 g light feta', 40, 'Light feta']], 'Spread the wrap with tzatziki, fill and roll tightly. Wrap in foil.'],
  ['turkey-wrap', '🦃', 'Turkey club wrap', 'wrap', true, '2 days', [['1 wholegrain wrap', 180, 'Wholegrain wraps'], ['75 g turkey breast slices', 75, 'Turkey breast slices'], ['20 g light cream cheese', 30, 'Light cream cheese'], ['1 slice 30+ cheese', 55, '30+ cheese slices'], ['Lettuce and tomato', 15, ['Lettuce', 'Tomatoes']], ['30 g avocado', 50, 'Avocado']], 'Spread the wrap with cream cheese, fill and roll tightly. Avocado stays green longer with a drop of lemon.'],
  ['hummus-wrap', '🥙', 'Hummus veggie wrap', 'wrap', true, '2 days', [['1 wholegrain wrap', 180, 'Wholegrain wraps'], ['50 g hummus', 135, 'Hummus'], ['Cucumber, pepper and spinach', 45, ['Cucumber', 'Peppers', 'Spinach']], ['20 g light feta', 40, 'Light feta']], 'Spread thickly with hummus, fill with vegetables and feta, roll tightly.'],
  ['chicken-pita', '🫓', 'Chicken & tzatziki pita', 'wrap', true, '1 day', [['1 wholegrain pita', 140, 'Wholegrain pita'], ['75 g chicken breast slices (kipfilet)', 80, 'Chicken breast slices (kipfilet)'], ['40 g tzatziki', 45, 'Tzatziki'], ['Cucumber, tomato and lettuce', 20, ['Cucumber', 'Tomatoes', 'Lettuce']], ['1 apple', 85, 'Apples']], 'Fill the pita the evening before, wrap in foil. Apple on the side.'],
  ['mezze', '🧆', 'Mezze box', 'wrap', true, '2 days', [['3 falafel balls', 170, 'Falafel (chilled)'], ['30 g hummus', 80, 'Hummus'], ['1 small wholegrain pita, to fill with the falafel & hummus', 140, 'Wholegrain pita'], ['Cucumber and tomato', 20, ['Cucumber', 'Cherry tomatoes']]], 'Everything in a box with compartments; fill the pita at lunch. Falafel is good cold, or warm it briefly.'],
  // 🥗 Salads
  ['pasta-chicken', '🍝', 'Chicken pesto pasta salad', 'salad', false, '2 days', [['150 g cooked wholegrain pasta (60 g dry)', 190, 'Wholegrain pasta'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['1 tbsp pesto', 80, 'Pesto'], ['Handful of spinach', 10, 'Spinach']], 'Cook the pasta, rinse cold and mix with everything. Keep in a box in the fridge.'],
  ['pasta-mozza', '🍅', 'Pasta caprese', 'salad', false, '2 days', [['150 g cooked wholegrain pasta (60 g dry)', 190, 'Wholegrain pasta'], ['1 tbsp pesto', 80, 'Pesto'], ['50 g light mozzarella balls', 85, 'Mozzarella light mini balls'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['Rocket', 5, 'Rocket']], 'Cook the pasta, rinse cold, mix with pesto, mozzarella and halved tomatoes. Rocket on top in the morning.'],
  ['couscous-feta', '🥗', 'Couscous, chickpea & feta', 'salad', false, '2 days', [['150 g cooked couscous (55 g dry)', 170, 'Wholegrain couscous'], ['75 g chickpeas', 90, 'Chickpeas (can)'], ['30 g light feta', 60, 'Light feta'], ['Cucumber and pepper', 25, ['Cucumber', 'Peppers']], ['1 tsp olive oil + lemon', 40, ['Lemons']]], 'Pour boiling water over the couscous, wait 5 minutes, fluff up. Mix with the rest.'],
  ['couscous-chicken', '🍗', 'Couscous, chicken & roasted veg', 'salad', false, '2 days', [['150 g cooked couscous (55 g dry)', 170, 'Wholegrain couscous'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['150 g roasted vegetables', 75, 'Courgette, pepper, red onion'], ['20 g hummus', 55, 'Hummus']], 'Roast a tray of vegetables for 25 minutes at 200 °C (enough for 2 days). Mix with couscous and chicken, hummus on top.'],
  ['quinoa-egg', '🥚', 'Quinoa bowl with egg', 'salad', false, '2 days', [['150 g cooked quinoa (50 g dry)', 180, 'Quinoa'], ['2 boiled eggs', 156, 'Eggs'], ['100 g roasted vegetables', 50, 'Courgette, pepper, red onion']], 'Cook the quinoa and boil the eggs. Fill a box with quinoa, vegetables and halved eggs.'],
  ['burrito-bowl', '🌶️', 'Burrito bowl', 'salad', false, '2 days', [['120 g cooked brown rice (40 g dry)', 130, 'Brown rice'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['75 g black beans', 85, 'Black beans (can)'], ['50 g sweetcorn', 45, 'Sweetcorn (can)'], ['2 tbsp salsa', 20, 'Salsa']], 'Cook the rice, rinse the beans and corn. Fill a box. Salsa in a small pot.'],
  ['sweet-potato', '🍠', 'Sweet potato & black bean bowl', 'salad', false, '2 days', [['150 g roasted sweet potato', 130, 'Sweet potatoes'], ['100 g black beans', 115, 'Black beans (can)'], ['50 g sweetcorn', 45, 'Sweetcorn (can)'], ['30 g light feta', 60, 'Light feta'], ['2 tbsp salsa + 2 tbsp yoghurt', 50, ['Salsa', 'Low-fat yoghurt']]], 'Roast the sweet potato in cubes for 25 minutes at 200 °C. Fill a box with the rest.'],
  ['nicoise', '🥔', 'Niçoise salad', 'salad', false, '2 days', [['150 g boiled baby potatoes', 120, 'Baby potatoes'], ['100 g green beans', 30, 'Green beans'], ['Small can of tuna in water', 110, 'Tuna in water, small cans'], ['1 boiled egg', 78, 'Eggs'], ['30 g olives', 40, 'Olives']], 'Boil potatoes, beans and egg ahead. Mix in a box, a splash of vinegar and mustard on top.'],
  ['potato-chicken', '🥗', 'Potato salad with chicken', 'salad', false, '2 days', [['200 g boiled baby potatoes', 160, 'Baby potatoes'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['100 g green beans', 30, 'Green beans'], ['30 g mustard-yoghurt dressing', 40, ['Low-fat yoghurt', 'Mustard']], ['1 boiled egg', 78, 'Eggs']], 'Boil potatoes, beans and egg. Mix 2 tbsp yoghurt with 1 tsp mustard as a dressing.'],
  ['noodles', '🥜', 'Peanut noodle salad', 'salad', false, '2 days', [['150 g cooked wholewheat noodles', 200, 'Wholewheat noodles'], ['50 g edamame', 60, 'Frozen shelled edamame'], ['Cucumber and pepper strips', 35, ['Cucumber', 'Peppers']], ['1 tbsp peanut sauce', 70, 'Peanut sauce (satésaus)'], ['5 g sesame seeds', 30, 'Sesame seeds']], 'Cook the noodles, rinse cold. Mix with vegetables, edamame and the sauce.'],
  ['lentil-feta', '🫘', 'Lentil & feta salad', 'salad', true, '2 days', [['150 g lentils (can, drained)', 150, 'Lentils (can)'], ['30 g light feta', 60, 'Light feta'], ['Tomato, cucumber and pepper', 35, ['Cherry tomatoes', 'Cucumber', 'Peppers']], ['1 slice wholegrain bread', 85, BREAD], ['20 g hummus on the bread', 55, 'Hummus'], ['Vinegar and mustard', 5, 'Mustard']], 'Rinse the lentils and mix with the vegetables, feta, vinegar and mustard. Bread with hummus on the side.'],
  // 🍲 Soup & warm
  ['lentil-pasta', '🍝', 'Pasta with lentil tomato sauce', 'warm', false, '3 days', [['150 g cooked wholegrain pasta (60 g dry)', 190, 'Wholegrain pasta'], ['200 g lentil tomato sauce', 150, null], ['10 g grated parmesan', 40, 'Parmesan']], 'Make the lentil tomato sauce (see the recipes, 4 portions). Freeze what you won\'t eat within 3 days.'],
  ['chili', '🌶️', 'Chili con carne with rice', 'warm', false, '3 days', [['300 g chili con carne', 280, null], ['100 g cooked brown rice', 110, 'Brown rice']], 'Make the chili (see the recipes, 4 portions). Freezes well.'],
  ['fried-rice', '🍳', 'Fried rice', 'warm', false, '2 days', [['150 g cooked brown rice (50 g dry)', 165, 'Brown rice'], ['1 egg', 78, 'Eggs'], ['100 g frozen peas and carrots', 60, 'Frozen peas and carrots'], ['50 g grilled chicken pieces', 70, 'Grilled chicken pieces'], ['Soy sauce, ½ tsp oil', 30, 'Soy sauce']], 'Fry the cold rice with the vegetables and chicken, push aside, scramble the egg in and mix. Add soy sauce. Eat warm or cold.'],
  ['lentil-soup', '🍲', 'Red lentil soup & cheese sandwich', 'warm', false, '3 days', [['350 ml red lentil soup', 255, null], ['1 slice wholegrain bread', 85, BREAD], ['1 slice 30+ cheese on the bread', 55, '30+ cheese slices']], 'Make the soup (see the recipes, 4 portions). Take it in a thermos, or warm it at work.'],
  ['veg-soup', '🥣', 'Vegetable soup & cheese sandwich', 'warm', true, '3 days', [['400 ml vegetable soup', 100, ['Vegetable soup (fresh, chilled)']], ['2 slices wholegrain bread', 170, BREAD], ['2 slices 30+ cheese', 110, '30+ cheese slices']], 'Ready-made fresh soup from the chilled shelf, just warm it up. Cheese sandwich the evening before.'],
  ['quiche', '🥧', 'Crustless quiche & bread', 'warm', false, '3 days', [['¼ crustless veggie quiche', 280, null], ['1 slice wholegrain bread', 85, BREAD], ['20 g light cream cheese on the bread', 30, 'Light cream cheese'], ['Side salad', 15, 'Lettuce']], 'Bake the quiche (see the recipes), cut into 4. Eat cold or warm.'],
].map(x => MP_MEAL(...x));
// Link the homemade parts of breakfasts and lunches to their recipe.
{ const link = { '2 egg muffins': 'eggmuf', '2 baked oat muffins': 'oatmuf', '2 slices healthier banana bread': 'bnbread', '2 skyr protein muffins': 'skymuf', '¼ veggie frittata': 'frit',
    '200 g lentil tomato sauce': 'lsauce', '300 g chili con carne': 'chili', '350 ml red lentil soup': 'lsoup', '¼ crustless veggie quiche': 'quiche' };
  for (const m of [...MP_BREAKFAST, ...MP_LUNCH]) for (const x of m.parts) if (link[x.t]) { x.r = link[x.t]; x.buy = []; } }

/* ---------- Products to add or exchange ---------- */
// [group, text, kcal, shopping name]. Groups match the snack box parts.
const SB_LIB = [
  ...[['High-protein pudding (200 g)', 150, 'High-protein pudding'], ['High-protein yoghurt cup', 140, 'High-protein yoghurt cups'], ['Skyr cup (150 g)', 95, 'Skyr cups'], ['100 g skyr', 63, 'Skyr'],
    ['150 g low-fat quark', 85, 'Low-fat quark (magere kwark)'], ['100 g cottage cheese', 95, 'Cottage cheese'], ['Cottage cheese (200 g tub)', 190, 'Cottage cheese 200 g'], ['1 boiled egg', 78, 'Ready-boiled eggs'],
    ['2 boiled eggs', 156, 'Ready-boiled eggs'], ['1 slice 30+ cheese', 55, '30+ cheese slices'], ['50 g lean ham', 55, 'Lean ham'], ['50 g turkey breast slices', 50, 'Turkey breast slices'],
    ['50 g chicken breast slices (kipfilet)', 55, 'Chicken breast slices (kipfilet)'], ['75 g grilled chicken pieces', 105, 'Grilled chicken pieces'], ['Small can of tuna in water', 110, 'Tuna in water, small cans'],
    ['50 g smoked salmon', 90, 'Smoked salmon'], ['50 g light mozzarella balls', 85, 'Mozzarella light mini balls'], ['30 g light feta', 60, 'Light feta'], ['Babybel Light', 40, 'Babybel Light'],
    ['Beef jerky (25 g)', 75, 'Beef jerky'], ['100 g edamame (thawed)', 125, 'Frozen shelled edamame'], ['High-protein drink (250 ml)', 165, 'High-protein drink'], ['Protein bar', 200, 'Protein bars'],
    ['200 ml milk', 92, 'Milk']].map(x => ['p', ...x]),
  ...[['1 apple', 85, 'Apples'], ['1 pear', 90, 'Pears'], ['1 mandarin', 35, 'Mandarins'], ['2 mandarins', 70, 'Mandarins'], ['1 banana', 105, 'Bananas'], ['1 kiwi', 45, 'Kiwis'], ['2 kiwis', 90, 'Kiwis'],
    ['1 orange', 60, 'Oranges'], ['2 plums', 60, 'Plums'], ['100 g grapes', 70, 'Grapes'], ['125 g blueberries', 70, 'Blueberries'], ['125 g raspberries', 45, 'Raspberries'], ['100 g frozen berries', 50, 'Frozen berries'],
    ['100 g snack cucumbers', 30, 'Snack cucumbers'], ['100 g snack peppers', 30, 'Snack peppers'], ['100 g cherry tomatoes', 20, 'Cherry tomatoes'], ['100 g sugar snaps', 45, 'Sugar snap peas'], ['100 g radishes', 15, 'Radishes'],
    ['1 slice wholegrain bread (volkoren)', 85, BREAD], ['1 slice rye bread', 80, 'Rye bread (roggebrood)'], ['1 Wasa (knäckebröd)', 35, WASA], ['2 Wasa (knäckebröd)', 70, WASA], ['1 krentenbol', 165, 'Krentenbollen'],
    ['1 wholegrain wrap', 180, 'Wholegrain wraps'], ['2 dried figs', 90, 'Dried figs'], ['3 dates', 70, 'Dates'], ['3 prunes', 70, 'Prunes'], ['30 g oats', 113, 'Oats']].map(x => ['f', ...x]),
  ...[['2 Tiny Tony\'s (mini Tony\'s Chocolonely bars)', 95, 'Tony\'s Chocolonely Tiny Tony\'s'], ['15 g dark chocolate', 80, 'Dark chocolate 70%'], ['20 g dark chocolate', 110, 'Dark chocolate 70%'], ['1 stroopwafel', 130, 'Stroopwafels'],
    ['30 g liquorice (drop)', 100, 'Liquorice (drop)'], ['15 g pretzels', 60, 'Pretzels'], ['25 g pretzels', 95, 'Pretzels'], ['KitKat 2-finger', 105, 'KitKat 2-finger'], ['Mini chocolate bar (fun size)', 90, 'Mini chocolate bars'],
    ['25 g oven-baked crisps', 110, 'Oven-baked crisps'], ['20 g salted pistachios', 115, 'Salted pistachios'], ['20 g salted cashews', 120, 'Salted cashews'], ['1 slice ontbijtkoek', 80, 'Ontbijtkoek'],
    ['Rice cake with milk chocolate (chocolade rijstwafel)', 85, 'Chocolate rice cakes (chocolade rijstwafels)'], ['2 Lotus biscuits', 75, 'Lotus Biscoff'], ['Mini bag of sweets', 70, 'Mini bags of sweets'],
    ['20 g salted sticks (zoute stengels)', 75, 'Salted sticks (zoute stengels)'], ['25 g Japanese mix (Japanse mix)', 120, 'Japanese mix (Japanse mix)'], ['20 g coated peanuts (borrelnootjes)', 105, 'Coated peanuts (borrelnootjes)'],
    ['4 TUC crackers', 95, 'TUC crackers'], ['50 g olives', 70, 'Olives'], ['Seaweed snack', 25, 'Seaweed snack']].map(x => ['s', ...x]),
  ...[['15 g jam', 35, 'Jam'], ['15 g reduced-sugar jam', 20, 'Reduced-sugar jam'], ['1 tsp honey', 21, 'Honey'], ['1 tsp apple syrup (appelstroop)', 25, 'Appelstroop'], ['15 g peanut butter', 90, 'Peanut butter'],
    ['20 g light cream cheese', 30, 'Light cream cheese'], ['30 g hummus', 80, 'Hummus'], ['1 tsp pesto', 30, 'Pesto'], ['10 g chocolate sprinkles (hagelslag)', 40, 'Hagelslag'], ['Thin layer of halvarine', 15, 'Halvarine'],
    ['15 g light mayonnaise', 45, 'Light mayonnaise'], ['A little mustard', 5, 'Mustard'], ['15 g granola', 65, 'Granola'], ['10 g chopped nuts', 60, 'Chopped nuts'], ['10 g chia seeds', 50, 'Chia seeds'],
    ['1 tsp cocoa powder', 10, 'Cocoa powder'], ['1 tbsp sweet chilli sauce', 30, 'Sweet chilli sauce']].map(x => ['t', ...x]),
].map(([g, t, kcal, buy]) => ({ g, t, kcal, buy: [buy] }));

/* ---------- The three kinds ---------- */
const SB_ROLE = { p: ['🥚', 'Protein'], f: ['🍎', 'Fibre: fruit, veg & grains'], s: ['🍫', 'Soul: sweet or salty'], t: ['➕', 'Toppings & spreads'] };
const SB_SNACKS = ['morning', 'afternoon', 'evening'];
const SB_KINDS = {
  breakfast: { ico: '🍳', l: 'Breakfast', list: MP_BREAKFAST, what: 'breakfast', lo: 360, hi: 440, cats: [['bread', '🍞 Bread'], ['yog', '🥣 Yoghurt & oats'], ['eggs', '🥚 Eggs'], ['baked', '🧁 Baked ahead']] },
  lunch:     { ico: '🥗', l: 'Lunch', list: MP_LUNCH, what: 'lunch', lo: 360, hi: 440, cats: [['bread', '🥪 Bread'], ['wrap', '🌯 Wraps'], ['salad', '🥗 Salads'], ['warm', '🍲 Soup & warm']] },
  snack:     { ico: '🧺', l: 'Snack box', list: SB_BOXES, what: 'snack box', lo: 300, hi: 400, cats: [['sweet', '🍫 Sweet'], ['salty', '🧂 Salty'], ['home', '🧁 Homemade']] },
};
// Options that were renamed or replaced keep working in plans made before.
const SB_RENAMED = { 'oats-berry': 'por-berry', 'oats-pb': 'por-pb', 'oats-choc': 'por-choc', 'oats-apple': 'por-apple', 'oats-carrot': 'por-carrot', bircher: 'por-apple', 'skyr-popcorn': 'skyr-crisps', 'skyr-oats': 'skyr-muffin' };
const SB_KIND_IDS = Object.keys(SB_KINDS);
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
  s = isObj(s) ? s : {}; const o = { plan: { breakfast: {}, lunch: {}, snack: {} }, packed: {}, eaten: {}, custom: { breakfast: {}, lunch: {}, snack: {} }, dayEdit: {} };
  const old = keyOf(addDays(today(), -120)), ok = k => /^\d{4}-\d{2}-\d{2}$/.test(k) && k >= old, kk = x => { const [a, b] = String(x).split(':'); return SB_KINDS[a] && ok(b || ''); };
  const plan = isObj(s.plan) ? s.plan : {};
  const id = (kind, v) => sbBase(kind, v) ? v : sbBase(kind, SB_RENAMED[v]) ? SB_RENAMED[v] : null;
  for (const kind of SB_KIND_IDS) for (const [k, v] of Object.entries(isObj(plan[kind]) ? plan[kind] : {})) if (ok(k) && id(kind, v)) o.plan[kind][k] = id(kind, v);
  const cu = isObj(s.custom) ? s.custom : {};
  for (const kind of SB_KIND_IDS) for (const [v, p] of Object.entries(isObj(cu[kind]) ? cu[kind] : {})) { const ps = sbCleanParts(p); if (sbBase(kind, v) && ps.length) o.custom[kind][v] = ps; }
  for (const [k, v] of Object.entries(isObj(s.dayEdit) ? s.dayEdit : {})) { const ps = isObj(v) ? sbCleanParts(v.parts) : []; if (kk(k) && ps.length && sbBase(k.split(':')[0], v.id)) o.dayEdit[k] = { id: v.id, parts: ps }; }
  for (const [k, v] of Object.entries(isObj(s.packed) ? s.packed : {})) if (kk(k) && v === true) o.packed[k] = true;
  for (const [k, v] of Object.entries(isObj(s.eaten) ? s.eaten : {})) if (kk(k) && Array.isArray(v)) o.eaten[k] = v.filter(x => SLOT_IDS.includes(x)).slice(0, 3);
  return o;
}
const sb = () => { if (!state.sb) state.sb = sbClean({}); const S = state.sb; S.custom = S.custom || { breakfast: {}, lunch: {}, snack: {} }; S.dayEdit = S.dayEdit || {}; return S; };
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
  for (const k of keys) { if (id) P[k] = id; else delete P[k]; } save(); render();
  const b = sbItem(kind, id), undo = { label: 'Undo', fn: () => { const Q = sb().plan[kind]; was.forEach(([k, v]) => { if (v) Q[k] = v; else delete Q[k]; }); save(); render(); } };
  toast(b ? `${b.e} ${b.n}: ${keys.length > 1 ? `${sbDayName(keys[0])} to ${sbDayName(keys[keys.length - 1])}` : sbDayName(keys[0])}` : 'Removed', undo);
}
const sbDayName = k => k === keyOf(today()) ? 'today' : k === keyOf(addDays(today(), 1)) ? 'tomorrow' : dfmt(parseKey(k), { weekday: 'long' });
const sbCap = s => s.replace(/^./, c => c.toUpperCase());

// What the plans of these days need from the shop: store items counted, recipes as ingredients.
function sbShopNeed(keys) {
  const need = new Map(), add = (t, n = 1) => need.set(t, (need.get(t) || 0) + n), recipes = new Set();
  for (const kind of SB_KIND_IDS) for (const k of keys) { const b = sbOf(kind, k); if (!b) continue;
    for (const x of b.parts) { if (x.r) recipes.add(x.r); else (x.buy || []).forEach(t => add(t)); } }
  for (const r of recipes) SB_R[r].ing.forEach(t => need.has(t) ? 0 : need.set(t, 0));
  // Fresh items counted once per day they're used; staples like oats or milk just once.
  const once = /oats|milk|honey|granola|peanut butter|chia|raisins|walnuts|almonds|seeds|pesto|salsa|soy|mayonnaise|mustard|olive|cream cheese|hummus|feta|skyr$|quark|rice|pasta|couscous|quinoa|noodles|bread|wraps|pita|spinach|lettuce|rocket|cress|cucumber|tomatoes|peppers|carrots|corn|beans|lentils|chickpeas|frozen|parmesan|yoghurt|tzatziki|cocoa|lemons|onion|pickles|sauce/i;
  return { list: [...need.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([t, n]) => (n > 1 && !once.test(t) ? `${n}× ` : '') + t), recipes: [...recipes] };
}

/* ---------- Views ---------- */
const sbParts = b => `<ul class="sb-parts">${b.parts.map(x => `<li>${x.role ? `<span title="${SB_ROLE[x.role][1]}">${SB_ROLE[x.role][0]}</span>` : '<span>·</span>'}${esc(x.t)}${x.r ? ` <button class="sb-rec" data-act="sb-rec" data-v="${x.r}">recipe</button>` : ''}<small>${x.kcal || ''}</small></li>`).join('')}</ul>`;
const sbTags = (kind, b) => `<span class="sb-kc">≈ ${b.kcal} kcal</span>${b.edited === 'always' ? '<span class="sb-tag home">✏️ your version</span>' : ''}${b.nc && kind !== 'snack' ? '<span class="sb-tag">no cooking</span>' : ''}${kind === 'snack' ? (b.wp ? '<span class="sb-tag">keeps a week</span>' : '<span class="sb-tag soft">2–4 days</span>') + (b.home ? '<span class="sb-tag home">homemade</span>' : '') : `<span class="sb-tag">keeps ${esc(b.keeps)}</span>`}`;

// What's planned today: on the Food page and the Meal prep tab.
function sbTodayCard(k = keyOf(ui.date || today())) {
  const isT = k === keyOf(today()), rows = SB_KIND_IDS.map(kind => [kind, sbOf(kind, k)]).filter(([, b]) => b);
  if (!rows.length) { if (!isT || !SB_KIND_IDS.some(kind => Object.keys(sb().plan[kind]).length)) return ''; return `<section class="card sb-today"><h2>🗓️ Meal prep</h2><p class="muted" style="margin:0 0 8px">Nothing planned for today.</p><button class="btn sm" data-act="sb-go">Plan meals</button></section>`; }
  const when = isT ? 'Today' : sbCap(dfmt(parseKey(k), { weekday: 'long' }));
  return `<section class="card sb-today"><h2>🗓️ ${esc(when)}'s prepped food</h2>${rows.map(([kind, b]) => { const K = SB_KINDS[kind], ate = sbEaten(kind, k), n = sbSlots(kind).length;
    return `<div class="sb-row ${ate ? 'done' : ''}" data-kind="${kind}"><h3><span>${K.ico}</span>${esc(K.l)}: ${b.e} ${esc(b.n)} <small>≈ ${b.kcal} kcal${b.edited === 'day' ? ' · ✏️ changed for this day' : b.edited ? ' · ✏️ your version' : ''}</small></h3>${sbParts(b)}
      ${kind === 'snack' && !ate ? `<p class="muted sb-note">One box covers all ${n > 1 ? `${n} snack moments` : 'snack moments'} of the day. Eat it in parts, whenever suits you.</p>` : ''}
      <div class="btn-row">${ate ? `<span class="sb-ok">✓ Eaten</span><button class="btn sm soft" data-act="sb-uneat" data-kind="${kind}" data-k="${k}">Undo</button>` : `<button class="btn primary sm" data-act="sb-eat" data-kind="${kind}" data-k="${k}">✓ Eaten</button><button class="btn sm" data-act="sb-edit" data-kind="${kind}" data-v="${b.id}" data-k="${k}">✏️ Change</button>`}</div></div>`; }).join('')}
    <div class="btn-row"><button class="btn sm soft" data-act="sb-go">🗓️ Meal prep</button></div></section>`;
}

function foodPrepTab() {
  const tk = keyOf(today()), days = sbWeekDays(), keys = days.map(keyOf), S = sb();
  const kind = SB_KINDS[ui.sbKind] ? ui.sbKind : (ui.sbKind = 'breakfast'), K = SB_KINDS[kind], P = S.plan[kind];
  if (!ui.sbFor || !keys.includes(ui.sbFor)) ui.sbFor = keys.includes(tk) ? tk : keys[0];
  const wkLabel = `${dfmt(days[0], { day: 'numeric', month: 'short' })} – ${dfmt(days[6], { day: 'numeric', month: 'short' })}`, until = sbUntilSat(ui.sbFor);
  let h = keys.includes(tk) ? sbTodayCard(tk) : '';
  // The kind switch and the week
  h += `<div class="sb-kinds" role="tablist">${SB_KIND_IDS.map(id => `<button role="tab" class="chip ${id === kind ? 'on' : ''}" aria-selected="${id === kind}" data-act="sb-kind" data-v="${id}">${SB_KINDS[id].ico} ${SB_KINDS[id].l}</button>`).join('')}</div>`;
  h += `<section class="card"><h2>📅 ${esc(K.l)} this week <small>${esc(wkLabel)}</small></h2>
    <div class="periodbar sb-wkbar"><button class="navbtn" data-act="sb-wk" data-v="-1" aria-label="Previous week">‹</button><div class="period-label"><small>Tap a day, then pick below</small></div><button class="navbtn" data-act="sb-wk" data-v="1" aria-label="Next week">›</button></div>
    <div class="sb-week">${days.map((dt, i) => { const k = keys[i], b = sbItem(kind, P[k]), ate = sbEaten(kind, k);
      return `<button class="sb-day ${k === ui.sbFor ? 'on' : ''} ${k < tk ? 'past' : ''} ${k === tk ? 'today' : ''} ${ate ? 'ate' : ''}" data-act="sb-for" data-v="${k}" aria-pressed="${k === ui.sbFor}"><small>${esc(dfmt(dt, { weekday: 'short' }))}</small><span>${b ? b.e : '＋'}</span>${ate ? '<i>✓</i>' : ''}</button>`; }).join('')}</div>
    <p class="sb-for">${(() => { const b = sbItem(kind, P[ui.sbFor]); return `<b>${esc(sbCap(sbDayName(ui.sbFor)))}:</b> ${b ? `${b.e} ${esc(b.n)} <button class="btn sm soft" data-act="sb-clear">Remove</button>` : '<span class="muted">nothing yet</span>'}`; })()}</p>
    <div class="btn-row"><button class="btn sm" data-act="sb-random">🎲 Fill the empty days for me</button>${keys.some(k => P[k]) ? '<button class="btn sm soft" data-act="sb-clear-wk">Clear the week</button>' : ''}</div></section>`;
  // Prep list and shopping for all three kinds
  const planned = keys.filter(k => SB_KIND_IDS.some(kd => S.plan[kd][k]));
  if (planned.length) {
    const items = planned.flatMap(k => SB_KIND_IDS.filter(kd => S.plan[kd][k]).map(kd => [kd, k])), nPacked = items.filter(([kd, k]) => S.packed[kd + ':' + k]).length, need = sbShopNeed(planned);
    h += `<section class="card"><h2>📦 Prep list <small>${nPacked} of ${items.length} ready</small></h2>
      <p class="muted sb-note">Breakfast and lunch: make them 1 or 2 days ahead, for example on Sunday for Monday and Tuesday, and on Tuesday for Wednesday and Thursday.</p>
      <ul class="sb-prep">${planned.map(k => `<li class="sb-pday"><b>${esc(dfmt(parseKey(k), { weekday: 'long', day: 'numeric', month: 'short' }))}</b></li>${SB_KIND_IDS.filter(kd => S.plan[kd][k]).map(kd => { const b = sbOf(kd, k), key = kd + ':' + k, done = !!S.packed[key];
        return `<li class="${done ? 'done' : ''}"><button class="nx-tick" data-act="sb-pack" data-v="${key}" aria-pressed="${done}">${done ? '✓' : ''}</button><span><b>${SB_KINDS[kd].ico} ${b.e} ${esc(b.n)}</b><small>${kd === 'snack' ? b.parts.map(x => esc(x.t)).join(' · ') + (b.wp ? '' : ' · <em>keeps 2–4 days</em>') : `${esc(b.how)} Keeps ${esc(b.keeps)}.`}</small></span></li>`; }).join('')}`).join('')}</ul>
      ${need.recipes.length ? `<p class="sb-note"><b>To make this week:</b> ${need.recipes.map(r => `<button class="sb-rec" data-act="sb-rec" data-v="${r}">${SB_R[r].e} ${esc(SB_R[r].t)}</button>`).join(' ')}</p>` : ''}
      <details class="sb-shop"><summary>🛒 Shopping for this week (${need.list.length})</summary><ul>${need.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>
      <div class="btn-row"><button class="btn sm" data-act="sb-shop">🛒 Add to my shopping list</button></div></section>`;
  }
  // All options of this kind
  ui.sbCat = ui.sbCat || {}; const f = ui.sbCat[kind] || 'all', nc = !!ui.sbNc;
  const shown = K.list.map(b => sbItem(kind, b.id)).filter(b => (f === 'all' || (f === 'wp' ? b.wp : b.cat === f)) && (!nc || b.nc));
  h += `<section class="card"><h2>${K.ico} All ${kind === 'snack' ? 'snack boxes' : kind === 'lunch' ? 'lunches' : 'breakfasts'} <small>${K.list.length} options, ${kind === 'snack' ? 'each 300–400 kcal' : 'each about 400 kcal'}</small></h2>
    <p class="muted sb-note">${kind === 'snack' ? 'Every box has one 🥚 protein, one 🍎 fibre and one 🍫 soul part, sometimes a ➕ topping. One box covers all the snack moments of a day.' : 'All of these can be made 1 or 2 days ahead.'} Picking for <b>${esc(sbDayName(ui.sbFor))}</b>.</p>
    <div class="sb-filter" role="group" aria-label="Categories">${[['all', 'All'], ...K.cats, ...(kind === 'snack' ? [['wp', '📦 Keeps a week']] : [])].map(([v, l]) => `<button class="chip ${v === f ? 'on' : ''}" data-act="sb-filter" data-v="${v}" aria-pressed="${v === f}">${l} <small>${v === 'all' ? K.list.length : K.list.filter(b => v === 'wp' ? b.wp : b.cat === v).length}</small></button>`).join('')}
      <button class="chip ${nc ? 'on' : ''}" data-act="sb-nc" aria-pressed="${nc}">🚫🍳 No cooking</button></div>
    ${shown.length ? '' : '<p class="fx-empty">Nothing in this category without cooking.</p>'}
    <div class="sb-list">${shown.map(b => { const isFor = P[ui.sbFor] === b.id, nWk = keys.filter(k => P[k] === b.id).length;
      return `<article class="sb-box ${isFor ? 'on' : ''}" data-box="${b.id}"><h3><span>${b.e}</span>${esc(b.n)}<small class="sb-cat">${esc((K.cats.find(c => c[0] === b.cat) || ['', ''])[1])}</small>${nWk ? `<small class="sb-n">${nWk}× this week</small>` : ''}</h3><div class="sb-tags">${sbTags(kind, b)}</div>${sbParts(b)}${b.how ? `<p class="sb-how">${esc(b.how)}</p>` : ''}
        <div class="btn-row"><button class="btn sm ${isFor ? 'soft' : 'primary'}" data-act="sb-pick" data-v="${b.id}">${isFor ? `✓ ${esc(sbDayName(ui.sbFor))}` : `Pick for ${esc(sbDayName(ui.sbFor))}`}</button>${until.length > 1 ? `<button class="btn sm" data-act="sb-pick-wk" data-v="${b.id}">Every day until Saturday</button>` : ''}<button class="btn sm soft" data-act="sb-edit" data-kind="${kind}" data-v="${b.id}" data-k="${ui.sbFor}">✏️ Change</button></div></article>`; }).join('')}</div></section>`;
  h += fold('sbrec', '👩‍🍳 Recipes', `${Object.keys(SB_R).length} recipes`, `<div class="sb-recs">${Object.entries(SB_R).map(([id, r]) => sbRecipe(id, r)).join('')}</div>`, false);
  return h;
}
const sbRecipe = (id, r) => `<article class="sb-recipe" id="sb-r-${id}"><h3>${r.e} ${esc(r.t)}</h3><p class="muted">${esc(r.makes)} · keeps ${esc(r.keeps)}</p><p><b>You need:</b> ${r.ing.map(esc).join(', ')}</p><p>${esc(r.how)}</p></article>`;

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="sb-"]'); if (!t) return;
  const v = t.dataset.v, S = sb(), keys = sbWeekDays().map(keyOf), kind = SB_KINDS[ui.sbKind] ? ui.sbKind : 'breakfast', P = S.plan[kind];
  switch (t.dataset.act) {
    case 'sb-go': if (sheet) closeSheet(); ui.view = 'food'; ui.fdTab = 'prep'; ui.sbWeek = sbSunday(today()); ui.sbFor = keyOf(today()); render(); window.scrollTo(0, 0); break;
    case 'sb-eat': sbEat(t.dataset.kind, t.dataset.k); break;
    case 'sb-uneat': sbUneat(t.dataset.kind, t.dataset.k); toast('Undone'); break;
    case 'sb-kind': ui.sbKind = v; render(); break;
    case 'sb-wk': ui.sbWeek = addDays(ui.sbWeek || sbSunday(today()), 7 * Number(v)); ui.sbFor = null; render(); break;
    case 'sb-for': ui.sbFor = v; render(); { const l = $('.sb-list'); if (l && l.scrollIntoView) l.scrollIntoView({ behavior: 'smooth', block: 'start' }); } break;
    case 'sb-pick': sbPick(kind, P[ui.sbFor] === v ? null : v, [ui.sbFor]); break;
    case 'sb-pick-wk': sbPick(kind, v, sbUntilSat(ui.sbFor)); break;
    case 'sb-clear': sbPick(kind, null, [ui.sbFor]); break;
    case 'sb-clear-wk': sbPick(kind, null, keys.filter(k => P[k])); break;
    case 'sb-random': {
      // Fill the open days (from today on) with options not used yet this week; for snacks, keep-a-week boxes first.
      const tk = keyOf(today()), open = keys.filter(k => k >= tk && !P[k]); if (!open.length) { toast('Every day left this week already has something.'); break; }
      const used = new Set(keys.map(k => P[k]).filter(Boolean)), pool = SB_KINDS[kind].list.filter(b => !used.has(b.id)).sort(() => Math.random() - .5).sort((a, b) => b.wp - a.wp);
      open.forEach((k, i) => { P[k] = pool[i % pool.length].id; }); save(); render();
      toast(`🎲 ${plural(open.length, 'day')} filled`, { label: 'Undo', fn: () => { open.forEach(k => delete sb().plan[kind][k]); save(); render(); } }); break; }
    case 'sb-pack': if (S.packed[v]) delete S.packed[v]; else S.packed[v] = true; save(); render(); break;
    case 'sb-shop': {
      const need = sbShopNeed(keys.filter(k => SB_KIND_IDS.some(kd => S.plan[kd][k]))).list, sh = (state.shop = state.shop || { manual: [], done: [] });
      const base = x => x.replace(/^\d+× /, '').toLowerCase(), have = new Set(sh.manual.map(m => base(m.t)));
      let n = 0; for (const t of need) if (!have.has(base(t))) { sh.manual.push({ id: uid(), t: t.slice(0, 60) }); n++; }
      save(); render(); toast(n ? `🛒 ${plural(n, 'item')} added to your shopping list (📖 Cookbook)` : 'Everything is already on your shopping list.'); break; }
    case 'sb-filter': ui.sbCat = ui.sbCat || {}; ui.sbCat[kind] = v; render(); break;
    case 'sb-nc': ui.sbNc = !ui.sbNc; render(); break;
    case 'sb-rec': { if (sheet) closeSheet(); openSheet({ kind: 'sb-rec', r: v }); break; }
  }
});
function sbSheet() { const r = SB_R[sheet.r]; if (!r) return ['', '', '']; return [`${r.e} ${esc(r.t)}`, sbRecipe(sheet.r, r), '<button class="btn" data-act="close">Close</button>']; }

/* ---------- In your daily plan: when to make things, and when to eat them ---------- */
// Breakfasts and lunches are made the day before. The same meal on following days is made in one go,
// as long as it keeps that long. Week-proof snack boxes are packed on Sunday, the others the day before.
// Anything whose making day has passed (planned late) moves to today.
const sbKeepDays = b => b.wp ? 7 : Math.max(1, parseInt(b.keeps, 10) || 2);
function sbBatches(fromKey = keyOf(today())) {
  const S = sb(), tk = keyOf(today()), start = addDays(parseKey(fromKey), -1), out = [];
  const days = Array.from({ length: 10 }, (_, i) => keyOf(addDays(start, i)));
  for (const kind of ['breakfast', 'lunch']) {
    let cur = null;
    for (const k of days) { const id = S.plan[kind][k], b = sbItem(kind, id);
      if (b && cur && cur.id === id && (parseKey(k) - parseKey(cur.eat[0])) / 864e5 < sbKeepDays(b)) { cur.eat.push(k); continue; }
      cur = b ? { kind, id, b, eat: [k] } : null; if (cur) out.push(cur); }
  }
  const snack = new Map();
  for (const k of days) { const b = sbItem('snack', S.plan.snack[k]); if (!b) continue;
    const mk = b.wp ? keyOf(sbSunday(parseKey(k))) : keyOf(addDays(parseKey(k), -1)), key = mk < tk ? tk : mk;
    if (!snack.has(key)) snack.set(key, { kind: 'snack', eat: [], boxes: [] }); const g = snack.get(key); g.eat.push(k); g.boxes.push(b); }
  for (const b of out) { const mk = keyOf(addDays(parseKey(b.eat[0]), -1)); b.make = mk < tk ? tk : mk; }
  for (const [mk, g] of snack) { g.make = mk; out.push(g); }
  for (const b of out) { b.keys = b.eat.map(k => b.kind + ':' + k); b.done = b.keys.every(x => S.packed[x]); b.ref = 'mk:' + b.keys[0];
    const dl = b.eat.map(k => k === tk ? 'today' : k === keyOf(addDays(today(), 1)) ? 'tomorrow' : dfmt(parseKey(k), { weekday: 'short' })).join(', ');
    if (b.kind === 'snack') { b.ico = '🧺'; b.t = `Pack ${b.eat.length > 1 ? `${b.eat.length} snack boxes` : 'your snack box'} for ${dl}`; b.sub = [...new Set(b.boxes.map(x => `${x.e} ${x.n}`))].join(' · '); }
    else { b.ico = b.b.e; b.t = `Make ${b.b.n.charAt(0).toLowerCase() + b.b.n.slice(1)} for ${dl}${b.eat.length > 1 ? ` (${b.eat.length} portions)` : ''}`; b.sub = `${SB_KINDS[b.kind].ico} ${SB_KINDS[b.kind].l} · ${b.b.how}`; } }
  return out;
}
// Today's food tasks: what to make today, and what to eat (from its meal time minus 30 minutes).
function sbTasksToday() {
  const tk = keyOf(today()), now = nowMin(), make = sbBatches().filter(b => b.make === tk && b.eat.some(k => k >= tk)), eat = [];
  for (const kind of SB_KIND_IDS) { const b = sbOf(kind, tk); if (!b || sbEaten(kind, tk)) continue;
    const slots = sbSlots(kind), d = state.days[tk] || {}; if (slots.every(s => d.meals && d.meals[s])) continue;
    const at = usualTime(slots.find(s => !(d.meals && d.meals[s])) || slots[0]);
    eat.push({ ref: `ea:${kind}:${tk}`, kind, b, at, due: now >= (toMin(at) ?? 0) - 30, t: kind === 'snack' ? `Your snack box: ${b.n}` : `Eat your ${kind}: ${b.n.charAt(0).toLowerCase() + b.n.slice(1)}`, ico: kind === 'snack' ? '🧺' : b.e }); }
  return { make, eat };
}
function sbTaskDone(ref) {
  const [ty, kind, k] = String(ref || '').split(':');
  if (ty === 'ea') { if (!sbEaten(kind, k)) sbEat(kind, k); return true; }
  if (ty === 'mk') { const b = sbBatches().find(x => x.ref === ref); if (b) { b.keys.forEach(x => { sb().packed[x] = true; }); save(); } return true; }
  return false;
}
// The planned meal, shown on the open meal in "Your rhythm" and the Food day line.
function sbPlannedFor(k, slot) {
  for (const kind of SB_KIND_IDS) { if (!sbSlots(kind).includes(slot)) continue; const b = sbOf(kind, k); if (b && !sbEaten(kind, k)) return { kind, b }; }
  return null;
}
// Ticking an open meal that has a plan logs the plan, with its foods.
function sbTick(k, slot) { const p = sbPlannedFor(k, slot); if (!p) return false; sbEat(p.kind, k); return true; }
// The Plan tab: a card with today's food prep and meals.
function sbPlanCard() {
  const { make, eat } = sbTasksToday(), tk = keyOf(today()), tom = sbBatches().filter(b => b.make === keyOf(addDays(today(), 1)));
  const ate = SB_KIND_IDS.filter(kind => sbOf(kind, tk) && sbEaten(kind, tk));
  if (!make.length && !eat.length && !ate.length && !tom.length) return SB_KIND_IDS.some(kind => Object.keys(sb().plan[kind]).length) ? '' : `<section class="card sb-plan"><h2>🗓️ Food prep</h2><p class="fx-empty">Plan breakfasts, lunches and snack boxes for the week, and the making and eating show up here and in Next up.</p><button class="btn sm" data-act="sb-go">🗓️ Plan meals</button></section>`;
  const row = (ref, done, ico, t, sub) => `<li class="fx-td ${done ? 'done' : ''}"><button class="nx-tick" data-act="sb-task" data-v="${esc(ref)}" aria-pressed="${done}" ${done ? 'disabled' : ''}>${done ? '✓' : ''}</button><span class="sb-tt"><b>${esc(ico)} ${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></li>`;
  return `<section class="card sb-plan"><h2>🗓️ Food prep today <small>${make.filter(b => !b.done).length + eat.length ? `${make.filter(b => !b.done).length + eat.length} to do` : 'all done ✓'}</small></h2>
    ${eat.length || ate.length ? `<h3 class="sb-h3">Eat</h3><ul class="fx-list">${eat.map(x => row(x.ref, false, x.ico, x.t, `around ${x.at}${x.kind === 'snack' ? ' · covers all snack moments' : ''}`)).join('')}${ate.map(kind => row('ea:' + kind + ':' + tk, true, SB_KINDS[kind].ico, `${SB_KINDS[kind].l}: ${sbOf(kind, tk).n}`, 'eaten')).join('')}</ul>` : ''}
    ${make.length ? `<h3 class="sb-h3">Make for later</h3><ul class="fx-list">${make.map(b => row(b.ref, b.done, b.ico, b.t, b.sub)).join('')}</ul>` : ''}
    ${tom.length ? `<p class="muted sb-note">Tomorrow: ${tom.map(b => esc(b.t)).join(' · ')}</p>` : ''}
    <div class="btn-row"><button class="btn sm soft" data-act="sb-go">🗓️ Meal prep</button></div></section>`;
}
document.addEventListener('click', e => { const t = e.target.closest('[data-act="sb-task"]'); if (!t) return; sbTaskDone(t.dataset.v); render(); });

/* ---------- Change a box or meal: remove, exchange or add, once or always ---------- */
// The new total is shown before anything is saved; for an exchange or an addition, every choice shows the total it would give.
const sbSame = (a, b) => JSON.stringify(a.map(x => [x.t, x.kcal])) === JSON.stringify(b.map(x => [x.t, x.kcal]));
const sbSum = parts => parts.reduce((a, x) => a + (x.kcal || 0), 0);
function sbEditOpen(kind, id, day) {
  const planned = day && sb().plan[kind][day] === id, b = planned ? sbOf(kind, day) : sbItem(kind, id); if (!b) return;
  if (sheet) closeSheet();
  openSheet({ kind: 'sb-edit', mk: kind, id, day: day || null, parts: b.parts.map(x => ({ ...x, buy: [...(x.buy || [])] })), start: b.parts.map(x => ({ ...x })), was: b.kcal, edited: b.edited || null, pick: null, g: 'f' });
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
      <ul class="sb-ed-lib">${SB_LIB.map((x, n) => [x, n]).filter(([x]) => x.g === S.g).map(([x, n]) => { const a = after(x.kcal);
        return `<li><button data-act="sb-ed-use" data-v="${n}"><span>${esc(x.t)}</span><small>${x.kcal} kcal · ${old ? (x.kcal >= old.kcal ? '+' : '−') + Math.abs(x.kcal - old.kcal) : '+' + x.kcal}</small><b>→ ${a} ${sbOk(kind, a)}</b></button></li>`; }).join('')}</ul>
      <p class="sb-ed-q">Or something of your own:</p>
      <div class="inline sb-ed-own"><input class="input" id="sb-own-t" maxlength="60" placeholder="What, e.g. 1 slice ontbijtkoek"><input class="input" id="sb-own-k" type="number" inputmode="numeric" min="0" max="2000" placeholder="kcal"><button class="btn" data-act="sb-ed-own">Use</button></div>
      <div class="btn-row"><button class="btn sm soft" data-act="sb-ed-back">‹ Back</button></div>`;
  } else {
    h += `<ul class="sb-ed-parts">${S.parts.map((x, i) => `<li><span title="${esc(SB_ROLE[x.role][1])}">${SB_ROLE[x.role][0]}</span><b>${esc(x.t)}</b><small>${x.kcal}</small>
      <button class="sb-ed-b" data-act="sb-ed-swap" data-i="${i}" aria-label="Exchange ${esc(x.t)}">⇄</button><button class="sb-ed-b" data-act="sb-ed-del" data-i="${i}" aria-label="Remove ${esc(x.t)}">−</button></li>`).join('')}</ul>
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
    case 'sb-ed-g': S.g = v; break;
    case 'sb-ed-back': S.pick = null; break;
    case 'sb-ed-use': { const x = lib(v); if (!x) break; if (S.pick && S.pick.i != null) S.parts[S.pick.i] = x; else S.parts.push(x); S.pick = null; break; }
    case 'sb-ed-use-add': { const x = lib(v); if (x) S.parts.push(x); break; }
    case 'sb-ed-use-swap': { const x = lib(v); if (x) S.parts[i] = x; break; }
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
