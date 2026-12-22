// Weight over time if someone eats the same number of calories every day.
// Pure functions: no browser, no storage. Used by "The math" and the "Future me" photo view.
// N is { kg, cm, age, fem, act } where act is the activity multiplier (1.2 to 1.725).

export const KCAL_PER_KG = 7700;

// Resting burn (Mifflin-St Jeor) at weight w and age a.
export function bmrAt(N, w, a = N.age) {
  return 10 * w + 6.25 * N.cm - 5 * a + (N.fem ? -161 : 5);
}

// The lowest weight the estimate will go to: the middle of the healthy BMI range (22) for someone above it,
// the bottom of the healthy range (18.5) for someone already below 22. Never above where they start.
export function healthyFloorKg(N) {
  const m2 = (N.cm / 100) ** 2, bmi = N.kg / m2;
  return Math.min(N.kg, Math.round((bmi > 22 ? 22 : 18.5) * m2 * 10) / 10);
}

// The weight where a fixed daily intake would match the daily burn, so weight stops changing.
export function settleKg(N, kcal) {
  return (kcal / N.act - 6.25 * N.cm + 5 * N.age - (N.fem ? -161 : 5)) / 10;
}

// Week by week. Burn is worked out again each week from the new weight (and a year older each 52 weeks),
// so loss and gain slow down on their own. The first week adds water and stored carbs. Loss stops at the healthy floor.
export function projectWeight(N, kcal, weeks, opt = {}) {
  const floor = opt.floor ?? healthyFloorKg(N);
  let w = N.kg; const out = [{ wk: 0, w }];
  for (let i = 1; i <= weeks; i++) {
    const tdee = bmrAt(N, w, N.age + (i - 1) / 52) * N.act, eat = typeof kcal === 'function' ? kcal(w, i, tdee) : kcal;
    let dw = (eat - tdee) * 7 / KCAL_PER_KG;
    if (i === 1 && eat < tdee) dw -= Math.min(1.5, 0.008 * N.kg); // glycogen and water
    if (i === 1 && eat > tdee) dw += Math.min(1, 0.005 * N.kg);
    let nw = w + dw;
    if (dw < 0 && nw < floor) nw = Math.min(w, floor);
    w = Math.max(30, nw); out.push({ wk: i, w });
  }
  return out;
}

// Everything the "Future me" screen says, in one object.
// delta: kcal a day above (+) or below (-) today's burn. tdee: today's burn.
// delta can also be { plan: k, min: kcal } to follow the app's own target: k times the day's burn, never under min,
// worked out again each week, so it keeps a steady gap as the body gets lighter.
export function planIntake(N, k, min) { return (w, i, tdee) => Math.max(min, bmrAt(N, w, N.age + (i - 1) / 52), tdee * k); }
export function weightOutlook(N, tdee, delta, weeks, floorKg) {
  const plan = typeof delta === 'object' && delta, floor = Math.min(N.kg, Math.max(healthyFloorKg(N), floorKg || 0));
  const kcal = plan ? Math.max(plan.min, bmrAt(N, N.kg), tdee * plan.plan) : tdee + delta;
  const pts = projectWeight(N, plan ? planIntake(N, plan.plan, plan.min) : kcal, weeks, { floor });
  const end = pts[pts.length - 1].w, change = end - N.kg;
  const fi = kcal < tdee ? pts.findIndex(p => p.w <= floor + 0.05) : -1;
  const settle = plan ? floor : settleKg(N, kcal);
  // "levelling off": the last 13 weeks moved less than 1 kg and we are not at the floor
  const back = pts[Math.max(0, pts.length - 14)].w;
  const levelling = weeks >= 52 && fi < 0 && Math.abs(end - back) < 1 && Math.abs(change) >= 1;
  return { kcal: Math.round(kcal), start: N.kg, end, change, floor, floorWeek: fi > 0 ? fi : null, settle, levelling, pts };
}

// Waist change in cm for a weight change in kg: about 1 cm per kg at first, never below a lean waist
// (0.45 of height), and gains slow the same way. waist is today's waist in cm.
export function waistChange(dW, waist, cm) {
  const lean = 0.45 * cm, room = Math.max(4, waist - lean);
  if (dW < 0) return -room * Math.tanh(-dW / room);
  const up = Math.max(20, waist * 0.5);
  return up * Math.tanh(dW / up);
}

// How much the photo is widened (>1) or narrowed (<1) at the belly. Kept between 0.7 and 1.3 with a soft curve, so a
// big loss still looks different at 1, 2 and 5 years, without stretching the photo until it looks wrong. capped is true when the real change is bigger.
export function photoScale(dWaist, waist) {
  const raw = dWaist / waist, lim = 0.3, s = lim * Math.tanh(raw / lim);
  return { S: 1 + s, capped: Math.abs(raw) > lim * 0.9 };
}

// Plain words for a number of weeks: "8 weeks", "6 months", "1 year", "2½ years".
export function spanWords(wk) {
  if (wk < 8) return `${wk} week${wk === 1 ? '' : 's'}`;
  if (wk < 50) { const m = Math.round(wk / 4.345); return `${m} month${m === 1 ? '' : 's'}`; }
  const y = Math.round(wk / 26) / 2, t = Number.isInteger(y) ? String(y) : `${Math.floor(y) || ''}½`;
  return `${t} year${y === 1 ? '' : 's'}`;
}

// Body fat now, as a rough estimate: from the waist when known (relative fat mass, Woolcott 2018),
// otherwise from BMI and age (Deurenberg 1991). Both can be several points off.
export function bodyFatPct(N, waist) {
  const bmi = N.kg / (N.cm / 100) ** 2, byBmi = 1.2 * bmi + 0.23 * N.age - (N.fem ? 5.4 : 16.2);
  const v = waistOk(N, waist) ? (N.fem ? 76 : 64) - 20 * (N.cm / waist) : byBmi;
  return Math.max(N.fem ? 12 : 5, Math.min(60, v));
}
// A saved waist is used only when it fits the body: a waist typed in inches into a cm box (46 for a 117 cm waist)
// would read as almost no body fat and stop every estimate. More than 15 points away from the BMI estimate means it is ignored.
export function waistOk(N, waist) {
  if (!(waist > 40) || !(N.cm > 0) || !(N.kg > 0)) return false;
  const bmi = N.kg / (N.cm / 100) ** 2, byBmi = 1.2 * bmi + 0.23 * N.age - (N.fem ? 5.4 : 16.2), byWaist = (N.fem ? 76 : 64) - 20 * (N.cm / waist);
  return Math.abs(byWaist - byBmi) <= 15;
}
// Milestones on the way to a target body fat, assuming muscle is kept (lifting and enough protein), so the weight lost is fat.
// target is the goal's body fat % (12 for visible abs in men). Returns each step with the first week the weight line reaches it,
// or null when it is not reached in the span.
export function milestones(N, pts, waist, target = N.fem ? 19 : 12, targetName = 'Your target') {
  const bf = bodyFatPct(N, waist), lean = N.kg * (1 - bf / 100);
  const mid = (N.fem ? [35, 30, 25] : [30, 25, 20, 15]).filter(p => p > target + 2 && p < bf - 1);
  const steps = [...mid.map(p => [p, `Body fat about ${p}%`, false]), ...(target < bf - 1 ? [[target, targetName, true]] : [])];
  return { bf, lean, list: steps.map(([p, name, last]) => { const kg = lean / (1 - p / 100), i = pts.findIndex(q => q.w <= kg); return { pct: p, name, kg, week: i > 0 ? i : null, last }; }) };
}

// The lightest the estimate goes while keeping muscle: body fat no lower than 8% (men) or 15% (women).
export function leanFloorKg(N, waist) {
  const lean = N.kg * (1 - bodyFatPct(N, waist) / 100);
  return Math.round(lean / (1 - (N.fem ? 0.15 : 0.08)) * 10) / 10;
}
