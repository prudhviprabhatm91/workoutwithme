// Gym sets typed in by hand, without the camera. Pure: checks the input and builds one record per set.
// Weights are stored in kg; lb is converted here. Dates are ISO yyyy-mm-dd, time HH:MM.
export const MANUAL_SCHEMA = 1;
export const MAX_ROWS = 10;
// input: { ex, date, time, unit, and either rows: [{ reps, load }] (one per set, each with its own reps and weight)
//          or the older sets + reps + load (the same for every set) }. Cardio in minutes uses reps as the minutes.
export function buildManualSets(input, today) {
  const errs = {}, ex = input.ex;
  if (!ex || !ex.id || ex.id === 'auto') errs.ex = 'Pick the exercise.';
  // cardio done for a length of time (treadmill, bike, rower, brisk walk...) is one session in minutes, not sets
  const mins = !!ex?.mins, timed = !!ex?.timed || mins, lb = input.unit === 'lb';
  const toKg = v => { const raw = v === '' || v == null ? 0 : +v; return lb ? raw * 0.45359237 : raw; };
  const kgErr = `Enter a weight up to ${lb ? '1100 lb' : '500 kg'}, or leave it empty.`;
  let min = 0, rows = [];
  if (mins) {
    min = Math.round(+input.reps * 2) / 2;
    if (!(min >= 1 && min <= 600)) errs.reps = 'Enter the minutes, from 1 to 600.';
  } else if (Array.isArray(input.rows)) {
    if (!input.rows.length) errs.reps = 'Add at least one set.';
    else if (input.rows.length > MAX_ROWS) errs.reps = `You can log up to ${MAX_ROWS} sets at a time.`;
    input.rows.slice(0, MAX_ROWS).forEach((r, i) => {
      const n = Math.round(+r.reps), kg = timed ? 0 : toKg(r.load);
      if (!errs.reps && !(n >= 1 && n <= (timed ? 3600 : 100))) errs.reps = `Set ${i + 1}: ${timed ? 'enter the seconds held, from 1 to 3600.' : 'enter the reps, from 1 to 100.'}`;
      if (!errs.kg && !(Number.isFinite(kg) && kg >= 0 && kg <= 500)) errs.kg = `Set ${i + 1}: ${kgErr[0].toLowerCase()}${kgErr.slice(1)}`;
      rows.push({ reps: n, kg });
    });
  } else {
    const sets = Math.round(+input.sets), n = Math.round(+input.reps), kg = timed ? 0 : toKg(input.load);
    if (!(sets >= 1 && sets <= 20)) errs.reps = 'Sets go from 1 to 20.';
    else if (!(n >= 1 && n <= (timed ? 3600 : 100))) errs.reps = timed ? 'Enter the seconds held, from 1 to 3600.' : 'Enter the reps, from 1 to 100.';
    if (!(Number.isFinite(kg) && kg >= 0 && kg <= 500)) errs.kg = kgErr;
    if (sets >= 1 && sets <= 20) rows = Array.from({ length: sets }, () => ({ reps: n, kg }));
  }
  const date = String(input.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errs.date = 'Pick the day.';
  else if (date > today) errs.date = "That day hasn't happened yet.";
  else if (Date.parse(today) - Date.parse(date) > 366 * 864e5) errs.date = 'Pick a day in the last year.';
  if (Object.keys(errs).length) return { errs };
  const time = /^\d{2}:\d{2}$/.test(input.time || '') ? input.time : null;
  if (mins) return { recs: [{ v: MANUAL_SCHEMA, manual: true, date, time, ex: ex.id, name: ex.name, timed: true, mins: true, reps: 0, seconds: Math.round(min * 60), partial: 0, score: null, kg: null, cue: null, setNo: 1 }], sets: 1, reps: 0, kg: null, min };
  const recs = rows.map((r, i) => { const kgR = r.kg ? Math.round(r.kg * 10) / 10 : null; return { v: MANUAL_SCHEMA, manual: true, date, time, ex: ex.id, name: ex.name, timed, reps: timed ? 0 : r.reps, seconds: timed ? r.reps : null, partial: 0, score: null, kg: timed ? null : kgR, cue: null, setNo: i + 1 }; });
  const kgs = recs.map(r => r.kg || 0);
  return { recs, sets: recs.length, reps: rows.reduce((a, r) => a + r.reps, 0), kg: Math.max(...kgs) || null };
}
// a length of time for people: 45 s, 12 min, 12 min 30 s, 1 h 5 min
export function durText(sec) {
  const s = Math.max(0, Math.round(+sec || 0));
  if (s < 60) return `${s} s`;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  if (h) return m ? `${h} h ${m} min` : `${h} h`;
  return r ? `${m} min ${r} s` : `${m} min`;
}
// one calorie figure for typed-in sets, used by both the preview and the save, so they always agree:
// the first set has no rest before it, each later one counts `rest` seconds of rest
// rest is counted after every set, so each set row shows the same kind of number (cardio ignores it)
export function manualKcal(recs, kcalOf, rest = 90) {
  const each = recs.map((r, i) => { const k = kcalOf(r, rest); return k == null || !Number.isFinite(k) ? null : Math.round(k * 10) / 10; });
  return { each, total: each.reduce((a, k) => a + (k || 0), 0), known: each.some(k => k != null) };
}
// calories the person types in themselves (from a watch or app) replace the estimate.
// The total is shared across the sets in the same proportions as the estimate, or evenly when there's no estimate.
export function ownKcal(value) { const v = Math.round(+value); return value !== '' && value != null && Number.isFinite(v) && v >= 1 && v <= 5000 ? v : null; }
export function splitOwnKcal(each, own) {
  const n = each.length; if (!n) return [];
  const base = each.map(k => (k > 0 ? k : 0)), sum = base.reduce((a, k) => a + k, 0);
  const out = base.map(k => Math.round((sum ? own * k / sum : own / n) * 10) / 10);
  out[n - 1] = Math.round((own - out.slice(0, -1).reduce((a, k) => a + k, 0)) * 10) / 10; // the parts add up to exactly what was typed
  return out;
}
