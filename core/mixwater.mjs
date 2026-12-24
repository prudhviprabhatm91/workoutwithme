// Supplements that are mixed in water: logging one can add that water to today's water, in one tap.
// Amounts are common label directions per serving; each person can change the amount or turn it off per supplement (fc.mixWater).
export const MIX_WATER = {
  creatine: 750, whey: 250, wheyiso: 250, casein: 300, plantprotein: 300, massgainer: 450, collagen: 250,
  preworkout: 300, betaalanine: 250, citrulline: 300, bcaa: 400, eaa: 300, glutamine: 250, electrolyte: 500, psyllium: 250
};
// already a made-up drink: its own volume counts as water, so nothing extra is added on top
export const AS_WATER = { ors: 1000 };
const MIX_MAX = 3000;
export function mixPrefs(raw) {
  const src = raw && raw.v === 1 && raw.items && typeof raw.items === 'object' ? raw.items : {}, items = {};
  for (const id of Object.keys(src)) {
    if (!(id in MIX_WATER) && !(id in AS_WATER)) continue;
    const x = src[id] || {}, ml = Math.round(+x.ml);
    items[id] = { on: x.on !== false, ...(Number.isFinite(ml) && ml >= 0 && ml <= MIX_MAX ? { ml } : {}) };
  }
  return { v: 1, items };
}
// what the add sheet shows for this food: null when it isn't taken with water
export function mixFor(id, raw) {
  const own = mixPrefs(raw).items[id] || {};
  if (id in AS_WATER) return { kind: 'self', on: own.on !== false, ml: AS_WATER[id] };
  if (id in MIX_WATER) return { kind: 'mix', on: own.on !== false, ml: own.ml ?? MIX_WATER[id], own: own.ml != null };
  return null;
}
// water to add when n servings are logged: a drink made up counts per serving, a powder's water is the amount set for one shake
export function mixWaterMl(id, n, raw, override) {
  const m = mixFor(id, raw); if (!m) return 0;
  const on = override && typeof override.on === 'boolean' ? override.on : m.on; if (!on || !(n > 0)) return 0;
  if (m.kind === 'self') return Math.min(MIX_MAX * 4, Math.round(m.ml * n));
  const ml = override && Number.isFinite(+override.ml) ? Math.round(+override.ml) : m.ml;
  return ml > 0 ? Math.min(MIX_MAX, ml) : 0;
}
export function mixSet(raw, id, { on, ml } = {}) {
  const p = mixPrefs(raw); if (!(id in MIX_WATER) && !(id in AS_WATER)) return p;
  const cur = p.items[id] || { on: true }, next = { ...cur };
  if (typeof on === 'boolean') next.on = on;
  if (id in MIX_WATER && Number.isFinite(+ml) && +ml >= 0 && +ml <= MIX_MAX) next.ml = Math.round(+ml);
  p.items[id] = next; return p;
}
