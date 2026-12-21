// Calories burned while lifting. Pure functions: no DOM, no browser APIs, no storage.
// Shared by the web app (inlined into index.html by tools/inline-core.mjs) and, later, the React Native app.
// Units in and out: kg, cm, seconds, kcal.

// Epley estimated one-rep max; less reliable above 12 reps
export function e1rm(kg, reps) { return reps > 0 && kg > 0 ? kg * (1 + Math.min(reps, 12) / 30) : 0; }

// 1 MET in kcal per minute: 3.5 mL O2 per kg per minute = kg × 3.5 ÷ 200 (the Compendium's standard).
// The Compendium's "corrected METs" re-express intensity against your own resting rate, but the energy works out the same, so we use the standard.
export function oneMetKcal(person) { const kg = +person?.kg; return kg > 0 ? 3.5 * kg / 200 : null; }

// typical travel of the weight in metres, from the exercise name
export function romOf(name) {
  const t = String(name || '').toLowerCase();
  if (/curl|extension|raise|fly|flye|kickback|pushdown|shrug|calf/.test(t)) return 0.35;
  if (/squat|lunge|split|step.?up|deadlift|rdl|thrust|bridge|leg press|row|pulldown|pull.?up|chin/.test(t)) return 0.5;
  if (/press|push|bench|dip/.test(t)) return 0.45;
  return 0.4;
}

// Lifting MET by effort, 2024 Adult Compendium of Physical Activities:
// 02054 3.5 (multiple exercises, 8 to 15 reps, varied resistance), 02052 5.0 (squats, deadlift), 02050 6.0 (vigorous)
export function liftMet({ baseMet = 5, timed = false, compound = true, loadKg = 0, reps = 0, best1rm = 0 } = {}) {
  if (timed || !(loadKg > 0)) return { met: baseMet, why: 'exercise type' };
  const rel = best1rm > 0 ? loadKg / best1rm : null;
  let met, why;
  if (rel != null) { met = rel >= 0.75 ? 6 : rel >= 0.5 ? 5 : 3.5; why = `${Math.round(rel * 100)}% of your best`; }
  else { met = reps && reps <= 6 ? 6 : compound && (!reps || reps <= 12) ? 5 : 3.5; why = 'reps and exercise'; }
  if (!compound) met = Math.min(met, 5);
  return { met, why };
}

// Burn for one set or a plan. The MET runs over lifting time plus rest (Compendium lifting values are whole-session averages).
// Load add-on: weight × 9.81 × travel × reps ÷ 0.22 muscle efficiency, never above a quarter of the MET part. After-burn: 5%.
// Returns { kcal, lift, work, after, min } or null. Treat as ±25%.
export function setBurn({ oneMet, met, sets = 1, reps = 0, secPerRep = 3, workSec, restSec, loadKg = 0, rom = 0.4, timed = false } = {}) {
  if (!(oneMet > 0) || !(met > 0)) return null;
  sets = Math.max(1, Math.min(20, sets)); reps = Math.max(0, Math.min(100, reps)); loadKg = Math.max(0, Math.min(500, +loadKg || 0));
  const work_s = workSec != null ? workSec : (timed ? 30 : reps * secPerRep) * sets;
  const rest_s = Math.max(0, Math.min(600 * sets, restSec != null ? restSec : (sets - 1) * 90));
  if (!(work_s > 0)) return null;
  const lift = met * oneMet * (work_s + rest_s) / 60;
  const work = loadKg && !timed ? Math.min(lift * 0.25, loadKg * 9.81 * rom * reps * sets / 0.22 / 4184) : 0;
  const after = (lift + work) * 0.05;
  return { kcal: lift + work + after, lift, work, after, min: (work_s + rest_s) / 60 };
}
