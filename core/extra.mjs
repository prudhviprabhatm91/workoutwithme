// Extra open datasets that load only when needed (Indian Nutrient Databank recipes, USDA FoodData Central,
// Open Food Facts, free-exercise-db),
// so the app stays light. A food or exercise someone actually logs is copied into their own saved list,
// so that day's log keeps its name and numbers even offline and even if the data file changes later.
// Pure: no DOM, no storage, no fetch. The page does the loading and saving.

export const EXTRA_FOOD_GROUP = 'More foods';
export const EXTRA_SOURCES = {
  indb: 'Indian Nutrient Databank (INDB), Current Developments in Nutrition, 2024',
  fedb: 'free-exercise-db (public domain)',
  usda: 'USDA FoodData Central, FNDDS (public domain, CC0 1.0)',
  off: 'Open Food Facts (ODbL 1.0)',
};

const xNum = (v, lo, hi) => { const n = +v; return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
const xTxt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const xIdOk = id => typeof id === 'string' && /^[a-z]{2}_[a-z0-9_]{1,48}$/.test(id);
const xKey = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();

// one food object from a data row or a saved copy; null if anything looks wrong
export function cleanExtraFood(x, src) {
  if (!x || !xIdOk(x.id)) return null;
  const name = xTxt(x.name, 80), serving = xTxt(x.serving, 40) || '1 serving';
  const g = xNum(x.g, 1, 2000), kcal = xNum(x.kcal, 0, 4000), p = xNum(x.p, 0, 400), c = xNum(x.c, 0, 800), f = xNum(x.f, 0, 400), fib = xNum(x.fib, 0, 200);
  if (!name || g == null || kcal == null || p == null || c == null || f == null) return null;
  return { id: x.id, name, serving, g, kcal, p, c, f, fib: fib || 0, grp: EXTRA_FOOD_GROUP, oil: false, extra: true, src: xTxt(x.src || src, 12) };
}

// data file { v, fields, foods: [[id, name, serving, g, kcal, p, c, f, fib], ...] } -> food objects
// Foods whose name is already in the app's own list are left out, so the app's checked entries win.
export function parseExtraFoods(json, src, existing = []) {
  if (!json || json.v !== 1 || !Array.isArray(json.foods)) return [];
  const have = new Set();
  for (const f of existing) { if (f && f.name) have.add(xKey(f.name)); for (const a of String(f && f.alias || '').split(/\s{2,}|,/)) if (a.trim().includes(' ')) have.add(xKey(a)); }
  const out = [], seen = new Set();
  for (const r of json.foods) {
    if (!Array.isArray(r)) continue;
    const [id, name, serving, g, kcal, p, c, f, fib] = r;
    const o = cleanExtraFood({ id, name, serving, g, kcal, p, c, f, fib, src }, src);
    if (!o || seen.has(o.id)) continue;
    const k = xKey(o.name); if (!k || have.has(k)) continue;
    seen.add(o.id); have.add(k); out.push(o);
  }
  return out;
}

// local results first (the app's own foods), then extra ones, without repeats
export function mergeResults(local, extra, max = 60) {
  const ids = new Set(local.map(f => f.id)), out = [...local];
  for (const f of extra) { if (out.length >= max) break; if (!ids.has(f.id)) { ids.add(f.id); out.push(f); } }
  return out;
}

// ---- the person's saved copies (localStorage key fc.extraFoods) ----
// shape v1: { v: 1, foods: [food, ...] }. Older or broken values become an empty v1 list; nothing else is touched.
export const ADOPT_MAX = 400;
export function migrateAdopted(raw) {
  const list = raw && raw.v === 1 && Array.isArray(raw.foods) ? raw.foods : Array.isArray(raw) ? raw : [];
  const out = [], seen = new Set();
  for (const x of list) { const o = cleanExtraFood(x, x && x.src); if (o && !seen.has(o.id)) { seen.add(o.id); out.push(o); } }
  return { v: 1, foods: out.slice(-ADOPT_MAX) };
}
// add (or refresh) one food; the oldest copies that today's or past logs no longer use go first when full
export function adoptFood(store, food, inUse = new Set()) {
  const s = migrateAdopted(store), o = cleanExtraFood(food, food && food.src);
  if (!o) return s;
  const foods = s.foods.filter(x => x.id !== o.id); foods.push(o);
  while (foods.length > ADOPT_MAX) { const i = foods.findIndex(x => !inUse.has(x.id)); foods.splice(i < 0 ? 0 : i, 1); }
  return { v: 1, foods };
}

// ---- exercises ----
const X_PART_KEYS = new Set(['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms', 'core', 'lowback', 'glutes', 'quads', 'hams', 'calves', 'hips', 'neck', 'cardio']);
// Equipment group for an open-list exercise, worked out from what it really needs (its name, its listed equipment and its steps).
// The source list files many moves that need a ball, a bar, a sled or a box under "body only" or "other", and a few under the wrong gear.
export const EX_GEAR = 'Bars, balls and other gear';
const EQ_BAR = /\b(chins?|chin-ups?|pull-?ups?|pullups|pulldowns|hanging|muscle up|rings?|parallel bars?|v-bar)\b|dips - |bar dip/;
const EQ_GEAR = /\b(balls?|physioball|plates?|sleds?|tires?|tyres?|atlas|stones?|kegs?|yoke|sandbags?|rickshaw|log|circus bell|conan'?s|car|chains?|ropes?|rings?|straps?|suspension|suspended|trx|pull-?up bar|chin-?up bar|pull-?up apparatus|parallel bars|dip station|benches|bench|box|boxes|platforms?|cones?|hurdles?|heavy bag|balance board|ab roller|wheel|wrist roller|harness|sledgehammer|hammers?|weighted belt)\b/;
const EQ_FIX = { "farmer's walk": 'Dumbbells and kettlebells', 'otis-up': EX_GEAR, 'platform hamstring slides': 'Home, no equipment', 'inverted row': EX_GEAR };
export function exGroup(x) {
  const n = String((x && x.name) || '').toLowerCase().trim(), eq = String((x && x.equipment) || '').toLowerCase(), g = String((x && x.g) || '');
  const t = n + ' ' + (Array.isArray(x && x.steps) ? x.steps : []).join(' ').toLowerCase();
  if (g === 'Stretching and mobility' || g === 'Cardio') return g;
  if (EQ_FIX[n]) return EQ_FIX[n];
  if (/smith|machine|leverage/.test(n)) return 'Machines';
  if (eq === 'barbell' || eq === 'e-z curl bar' || /trap bar|axle/.test(n)) return 'Barbell';
  if (eq === 'dumbbell' || eq === 'kettlebells' || /dumbbell|kettlebell/.test(n)) return 'Dumbbells and kettlebells';
  if (eq === 'cable' || /cable/.test(n)) return 'Cables';
  if (eq === 'bands' || /\bbands?\b/.test(n)) return 'Resistance bands';
  // listed as a machine: keep it there only when the steps really use one (a bar in a rack is a barbell move)
  if (eq === 'machine') return /\b(machine|lever|pads?|seat|platform|footplate|rollers?)\b/.test(t) ? 'Machines' : /barbell|\bbar\b/.test(t) ? 'Barbell' : EX_GEAR;
  if (eq === 'medicine ball' || eq === 'exercise ball') return EX_GEAR;
  if (eq === 'body only') return EQ_BAR.test(n) ? EX_GEAR : 'Home, no equipment';
  if (/\bmachine\b/.test(t) && !/smith machine bar|squat rack|power rack/.test(t)) return 'Machines';
  if (EQ_BAR.test(n) || EQ_GEAR.test(t)) return EX_GEAR;
  if (!eq && g) return g;
  return 'Home, no equipment';
}
export function cleanExtraEx(x) {
  if (!x || !xIdOk(x.id)) return null;
  const name = xTxt(x.name, 70); if (!name) return null;
  const steps0 = Array.isArray(x.steps) ? x.steps : [];
  const g = exGroup({ name, equipment: x.equipment, g: xTxt(x.g, 40), steps: steps0 }), kind = x.kind === 't' || x.kind === 'm' ? x.kind : 'r';
  const m = (Array.isArray(x.m) ? x.m : []).filter(k => X_PART_KEYS.has(k)).slice(0, 6);
  const steps = steps0.map(s => xTxt(s, 400)).filter(Boolean).slice(0, 8);
  const o = { id: x.id, name, g, m, steps, equipment: xTxt(x.equipment, 30), level: xTxt(x.level, 20), more: true };
  if (kind === 't') o.timed = true;
  if (kind === 'm') { o.timed = true; o.mins = true; o.met = 7; }
  return o;
}
// data file { v, ex: [[id, name, g, kind, equipment, level, m, steps], ...] }; names the app already has are left out
export function parseExtraEx(json, existing = []) {
  if (!json || json.v !== 1 || !Array.isArray(json.ex)) return [];
  const have = new Set(existing.map(e => xKey(e && e.name))), out = [], seen = new Set();
  for (const r of json.ex) {
    if (!Array.isArray(r)) continue;
    const [id, name, g, kind, equipment, level, m, steps] = r;
    const o = cleanExtraEx({ id, name, g, kind, equipment, level, m, steps });
    if (!o || seen.has(o.id) || have.has(xKey(o.name))) continue;
    seen.add(o.id); have.add(xKey(o.name)); out.push(o);
  }
  return out;
}
export function migrateAdoptedEx(raw) {
  const list = raw && raw.v === 1 && Array.isArray(raw.ex) ? raw.ex : [];
  const out = [], seen = new Set();
  for (const x of list) { const o = cleanExtraEx(x && { ...x, kind: x.mins ? 'm' : x.timed ? 't' : 'r' }); if (o && !seen.has(o.id)) { seen.add(o.id); out.push(o); } }
  return { v: 1, ex: out.slice(-ADOPT_MAX) };
}
export function adoptEx(store, ex) {
  const s = migrateAdoptedEx(store), o = cleanExtraEx(ex && { ...ex, kind: ex.mins ? 'm' : ex.timed ? 't' : 'r' });
  if (!o) return s;
  const list = s.ex.filter(x => x.id !== o.id); list.push(o);
  return { v: 1, ex: list.slice(-ADOPT_MAX) };
}
