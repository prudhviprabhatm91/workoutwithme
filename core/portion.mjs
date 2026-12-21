// How much of a food you ate: by pieces (6 almonds), by servings (1.5) or by grams (40 g).
// Everything is stored as servings, so old log entries keep working; pieces and grams only convert.

const NOT_COUNT = /\b(g|gm|gms|grams?|kg|ml|l|litres?|liters?|cups?|bowls?|glass(es)?|tablespoons?|teaspoons?|tbsps?|tsps?|katoris?|plates?|sachets?|scoops?|tablets?|capsules?|shots?|servings?|packs?|cans?|doses?|pegs?)\b/i;

// how many pieces one serving holds, from the serving text: '10 nuts' = 10, '2 pieces' = 2,
// '1 medium' = 1, '30 g, about 50' = 50, '1 cup' = none (not something you count)
export function piecesPerServing(serving) {
  const s = String(serving || '').trim();
  const about = s.match(/\babout (\d+)\b/i);
  if (about && +about[1] > 0) return +about[1];
  const m = s.match(/^(\d+)\s+([a-z][a-z ,()-]*)$/i);
  if (!m || +m[1] <= 0) return null;
  if (NOT_COUNT.test(m[2])) return null;
  return +m[1];
}

export const MODES = ['pieces', 'servings', 'grams'];
export const LIMIT_SERVINGS = 20;

// the modes that make sense for a food, best first
export function modesFor(f) {
  const pc = piecesPerServing(f && f.serving), out = [];
  if (pc) out.push('pieces');
  out.push('servings');
  if (f && +f.g > 0) out.push('grams');
  return out;
}
export const defaultMode = f => modesFor(f)[0];

// amount typed in a mode -> servings (null when it can't be used)
export function toServings(f, mode, amount) {
  const a = +amount; if (!(a > 0) || !Number.isFinite(a)) return null;
  if (mode === 'pieces') { const pc = piecesPerServing(f.serving); return pc ? a / pc : null; }
  if (mode === 'grams') return +f.g > 0 ? a / +f.g : null;
  return a;
}
// servings -> the amount to show in a mode (for editing a log entry)
export function fromServings(f, mode, n) {
  if (mode === 'pieces') { const pc = piecesPerServing(f.serving); return pc ? Math.round(n * pc * 100) / 100 : null; }
  if (mode === 'grams') return +f.g > 0 ? Math.round(n * f.g) : null;
  return Math.round(n * 100) / 100;
}
// the check before saving: a positive amount, and no more than 20 servings
export function checkAmount(f, mode, amount) {
  const n = toServings(f, mode, amount);
  if (n == null) return { ok: false, why: mode === 'grams' ? 'Type the grams, more than 0.' : mode === 'pieces' ? 'Type how many pieces, 1 or more.' : 'Type the servings, more than 0.' };
  if (n > LIMIT_SERVINGS) return { ok: false, why: `That's more than ${LIMIT_SERVINGS} servings. Check the number.` };
  if (n < 0.02) return { ok: false, why: 'That amount is too small to count.' };
  return { ok: true, n: Math.round(n * 1000) / 1000 };
}
// words for the sheet: "1 serving = 10 nuts, about 14 g, so 1 piece is about 1.4 g"
export function servingWords(f) {
  const pc = piecesPerServing(f.serving), g = +f.g;
  const sv = String(f.serving).replace(/,?\s*about (\d+)\b/i, ' (about $1 pieces)');
  let t = `1 serving = ${sv}${g > 0 && !/\bg\b/.test(f.serving) ? `, about ${g} g` : ''}`;
  if (pc && pc > 1 && g > 0) t += `. 1 piece is about ${Math.round(g / pc * 10) / 10} g`;
  return t;
}
// how a log entry reads: "6 pieces", "40 g", "1.5 × 1 cup"
export function amountWords(f, it) {
  if (it.mode === 'pieces' && it.qty) return `${it.qty} ${it.qty === 1 ? 'piece' : 'pieces'}`;
  if (it.mode === 'grams' && it.qty) return `${it.qty} g`;
  return `${it.n} × ${f.serving}`;
}
