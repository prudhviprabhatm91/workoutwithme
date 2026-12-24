// Typo-tolerant search shared by every search box (foods, own foods, supplements, exercises, Ask coach).
// Pure functions: no DOM, no storage, so the phone app can reuse them as they are.
// Ranking: exact word, then start of a word, then inside a word, then the same sound (Indian spellings),
// then small typos (Damerau-Levenshtein: 1 edit for words up to 5 letters, 2 for longer ones).

export const SEARCH_MAX_Q = 80; // longer input is cut, so a pasted essay can't slow the page

// lowercase, no accents, letters and digits only, single spaces
export function norm(s) {
  return String(s == null ? '' : s).slice(0, 400).normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

// plural to singular, so bananas = banana and berries = berry
export function stem(w) {
  if (w.length <= 3 || /\d/.test(w)) return w;
  if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
  if (/(ch|sh|x|ss|zz)es$/.test(w)) return w.slice(0, -2);
  if (/oes$/.test(w)) return w.slice(0, -2);
  if (/(ss|us|is)$/.test(w)) return w;
  if (/s$/.test(w)) return w.slice(0, -1);
  return w;
}

// a sound key that treats common Indian spellings as the same word:
// daal = dal, rotti = roti, paneer = panir, makhane = makhana, chiku = chikoo, kela, bhindi = bindi
export function phon(w) {
  let k = stem(w)
    .replace(/ck/g, 'k').replace(/ph/g, 'f').replace(/q/g, 'k').replace(/z/g, 'j').replace(/w/g, 'v')
    .replace(/([kgcjtdpbs])h/g, '$1')
    .replace(/ee|ea|ie|ii/g, 'i').replace(/oo|ou|uu/g, 'u').replace(/aa/g, 'a')
    .replace(/(.)\1+/g, '$1');
  if (k.length > 3) k = k.replace(/[aeiouy]+$/, '');
  k = k.replace(/y$/, 'i');
  return k;
}

// Damerau-Levenshtein (optimal string alignment), stops early once past max
export function editDistance(a, b, max = 9) {
  if (a === b) return 0;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  let p2 = null, p1 = Array.from({ length: lb + 1 }, (_, j) => j);
  for (let i = 1; i <= la; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(p1[j] + 1, cur[j - 1] + 1, p1[j - 1] + cost);
      if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      cur.push(v); if (v < best) best = v;
    }
    if (best > max) return max + 1;
    p2 = p1; p1 = cur;
  }
  return p1[lb];
}

export const allowedEdits = n => n < 3 ? 0 : n <= 5 ? 1 : 2;

const wordsOf = s => norm(s).split(' ').filter(Boolean);

// prepare an item's searchable text once: fields are [text, weight] pairs (name 1, aliases 0.9, extra 0.6)
export function prepare(fields) {
  return fields.filter(f => f && f[0]).map(([text, w]) => {
    const words = wordsOf(text), stems = words.map(stem);
    // core: words outside brackets, so 'Chapati / roti (no oil)' counts as two words like 'Jowar roti'
    return { w: w == null ? 1 : w, full: words.join(' '), joined: words.join(''), words, stems, keys: stems.map(phon), core: wordsOf(String(text).replace(/\([^)]*\)/g, ' ')).length || words.length };
  });
}

// how well one query word fits one word of an item, 0 to 100; the same word scores the same in every item,
// so a search over thousands of foods remembers it per query word (memo) instead of working it out again
function tokenScore(q, qs, qk, w, s, k, relax) {
  if (w === q || s === qs) return 100;
  let best = 0;
  const up = v => { if (v > best) best = v; };
  if (q.length >= 2 && (w.startsWith(q) || s.startsWith(qs))) up(85);
  if (qk.length >= 3 && k === qk) up(72);
  else if (qk.length >= 3 && k.startsWith(qk)) up(64);
  const max = allowedEdits(qs.length) + (relax ? 1 : 0);
  if (max > 0) {
    // the sound key is shorter than the word, so it gets its own, smaller allowance and none when very short
    const kmax = qk.length >= 4 ? Math.min(max, allowedEdits(qk.length) + (relax ? 1 : 0)) : -1;
    const d = Math.min(editDistance(qs, s, max), kmax >= 0 ? editDistance(qk, k, kmax) : 99);
    if (d <= max) up(58 - 10 * d);
    // a typo in a word that isn't finished yet: compare with the start of the word
    if (qs.length >= 4 && s.length > qs.length) {
      const dp = Math.min(editDistance(qs, s.slice(0, qs.length), max), editDistance(qs, s.slice(0, qs.length + 1), max));
      if (dp <= max) up(50 - 10 * dp);
    }
  }
  return best;
}
const queryMemo = q => ({ q, qs: stem(q), qk: phon(q), m: new Map() });

// how well one query word fits one prepared field, 0 to 100
function wordScore(q, f, relax, memo) {
  const mo = memo && memo.q === q ? memo : queryMemo(q);
  let best = 0;
  for (let i = 0; i < f.words.length; i++) {
    const w = f.words[i];
    let v = mo.m.get(w);
    if (v === undefined) { v = tokenScore(q, mo.qs, mo.qk, w, f.stems[i], f.keys[i], relax); mo.m.set(w, v); }
    if (v > best) best = v;
    if (best === 100) break;
  }
  if (best < 100 && q.length >= 3 && (f.full.includes(q) || f.joined.includes(q))) best = Math.max(best, 78);
  return best;
}

// score a whole query against a prepared item: every query word has to fit somewhere
export function scoreItem(qWords, prepared, relax = false, memos) {
  if (!qWords.length) return 0;
  let tot = 0;
  for (let j = 0; j < qWords.length; j++) {
    const q = qWords[j], mo = memos && memos[j];
    let b = 0;
    for (const f of prepared) { const v = wordScore(q, f, relax, mo) * f.w; if (v > b) b = v; }
    if (b <= 0) return 0;
    tot += b;
  }
  return tot / qWords.length;
}

export const queryWords = q => wordsOf(String(q == null ? '' : q).slice(0, SEARCH_MAX_Q)).slice(0, 8);

// search a list. fieldsOf(item) gives [[text, weight], ...]. Returns items, best first; ties keep list order.
export function search(items, q, fieldsOf, opts = {}) {
  const qw = queryWords(q);
  if (!qw.length) return [];
  const cache = opts.cache || new WeakMap();
  const out = [], memos = qw.map(queryMemo);
  items.forEach((it, i) => {
    if (it == null) return;
    let p = typeof it === 'object' ? cache.get(it) : null;
    if (!p) { p = prepare(fieldsOf(it)); if (typeof it === 'object') cache.set(it, p); }
    const s = scoreItem(qw, p, !!opts.relax, memos);
    if (s >= (opts.min || 1)) out.push({ it, s, i, n: p[0] ? p[0].core : 99 });
  });
  // equal scores: the shorter name is the closer match (Paneer before Paneer paratha)
  out.sort((a, b) => b.s - a.s || a.n - b.n || a.i - b.i);
  // once the words really appear somewhere, near-miss spellings only add noise (creatine is not carnitine)
  const top = out.length ? out[0].s : 0;
  const keep = out.filter(x => (opts.relax || top < 78 || x.s >= 60) && x.s >= top * 0.7);
  return keep.map(x => x.it);
}

// when nothing matches: the closest few names, one more typo allowed, for a "Did you mean" line
export function suggest(items, q, fieldsOf, n = 3, cache) {
  return search(items, q, fieldsOf, { relax: true, cache, min: 28 }).slice(0, n);
}

// the closest known word, for correcting a typo before a keyword search (Ask coach)
export function closestWord(vocab, w) {
  const qs = stem(norm(w)); if (qs.length < 4) return null;
  const qk = phon(qs), max = allowedEdits(qs.length);
  let best = null, bd = max + 1;
  for (const v of vocab) {
    if (Math.abs(v.length - qs.length) > max) continue;
    const d = Math.min(editDistance(qs, v, max), editDistance(qk, phon(v), max));
    if (d < bd) { bd = d; best = v; if (d === 0) break; }
  }
  return best;
}

// "6 almonds", "2x idli", "100 g paneer", "almonds 6": the amount is split off so the food name still matches
const NUMW = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, half: 0.5 };
const FRAC = { '½': 0.5, '¼': 0.25, '¾': 0.75 };
const UNIT = { x: null, pc: 'pieces', pcs: 'pieces', piece: 'pieces', pieces: 'pieces', no: 'pieces', nos: 'pieces', g: 'grams', gm: 'grams', gms: 'grams', gram: 'grams', grams: 'grams', gr: 'grams', serving: 'servings', servings: 'servings', scoop: 'servings', scoops: 'servings' };
export function amountOf(q) {
  const toks = String(q == null ? '' : q).toLowerCase().replace(/(\d)([a-z½¼¾])/g, '$1 $2').split(/\s+/).filter(Boolean);
  let qty = null, unit = null; const rest = [];
  const num = t => FRAC[t] ?? (/^\d+(\.\d+)?$/.test(t) ? +t : /^\d+\/\d+$/.test(t) ? +t.split('/')[0] / +t.split('/')[1] : null);
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i], v = num(t) ?? (i === 0 && toks.length > 1 ? NUMW[t] ?? null : null);
    if (v != null && qty == null && v > 0) { qty = v; if (toks[i + 1] in UNIT) { unit = UNIT[toks[i + 1]]; i++; } continue; }
    if (t === 'x' && qty != null) continue;
    rest.push(t);
  }
  return { q: rest.join(' '), qty, unit };
}
