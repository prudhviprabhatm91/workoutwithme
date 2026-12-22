// Cooked dishes the typed-meal reader knows as one item, so "1 plate chicken biryani" is the biryani
// (rice, chicken and oil together), not 300 g of chicken breast. Checked in this order, before single ingredients.
export const DISH_RE = [
  ['muttonbiryani', /(mutton|gosht|lamb|goat) (dum )?biri?yani/],
  ['eggbiryani', /egg biri?yani/],
  ['vegbiryani', /(veg|vegetable|paneer) (dum )?biri?yani/],
  ['chickenbiryani', /biri?yani/], // chicken biryani, and a biryani with no kind named
  ['friedrice', /fried rice/],
  ['pulao', /pulao|pulav|pilaf/],
  ['curdrice', /curd rice|daddojanam|thayir sadam/],
  ['lemonrice', /lemon rice|pulihora/],
  ['khichdi', /khichdi|khichri|pongal/],
  ['masaladosa', /masala dosa/],
  ['pesarattu', /pesarattu|moong dosa/],
  ['dosa', /dosa|dosai/],
  ['idli', /idli|idly/],
  ['upma', /upma/],
  ['poha', /poha|atukulu/],
  ['vada', /vada|vadai/],
  ['fishmanchurian', /(fish|machli|chepa|meen) manch[a-z]*/],
  ['chilliprawn', /(chill?[iy]e?|garlic) (garlic |chill?[iy]e? )?(prawns?|shrimps?|royyalu)/],
  ['gingerprawn', /ginger (garlic )?(prawns?|shrimps?|royyalu)/],
  ['butterchicken', /butter chicken|murgh makhani/],
  ['chickencurry', /chicken curry|chicken gravy/],
  ['paneerbutter', /paneer butter masala|paneer makhani/],
  ['pavbhaji', /pav bhaji/],
  ['chole_bhature', /chole bhature|chola bhatura/],
];
// one ingredient row per 100 g from a dish in the food list: [id, name, serving, grams, kcal, protein, carbs, fat, fibre]
export function dishIng(row, re) {
  const [id, name, serving, g, kcal, p, c, f, fib] = row;
  if (!(g > 0)) return null;
  const per = v => Math.round(v * 1000 / g) / 10; // per 100 g, one decimal
  // pieces (idli, dosa, vada) are counted, everything else is weighed by plate, bowl or cup
  return { id, name: `${name} (${serving} = ${g} g)`, per: serving.replace(/^1 /, '').split(' ')[0], kcal: per(kcal), p: per(p), c: per(c), f: per(f), fib: per(fib), g, re, each: /^1 (piece|medium|dosa)\b/.test(serving), dish: true };
}
// the first dish named in a piece of text, or null
export function firstDish(text) {
  const t = String(text == null ? '' : text).toLowerCase();
  for (const [id, re] of DISH_RE) if (re.test(t)) return id;
  return null;
}
// once a dish is found in a piece of text, the words that name it (its kind too, like "chicken" in
// "chicken biryani") are spent, so they don't come back as a second item such as chicken breast
const DISH_KIND = ['chicken', 'mutton', 'gosht', 'lamb', 'goat', 'egg', 'veg', 'vegetable', 'paneer', 'dum', 'murgh', 'moong', 'masala'];
export function dishBlank(seg, name) {
  const words = new Set([...String(name || '').replace(/\(.*?\)/g, ' ').toLowerCase().split(/[^a-z]+/).filter(w => w.length >= 3), ...DISH_KIND]);
  return String(seg).replace(/[a-z]+/g, w => words.has(w) ? ' '.repeat(w.length) : w);
}
