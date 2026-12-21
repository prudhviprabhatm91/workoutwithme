// Gym sets typed in by hand, without the camera. Pure: checks the input and builds one record per set.
// Weights are stored in kg; lb is converted here. Dates are ISO yyyy-mm-dd, time HH:MM.
export const MANUAL_SCHEMA = 1;
export function buildManualSets(input, today) {
  const errs = {}, ex = input.ex;
  if (!ex || !ex.id || ex.id === 'auto') errs.ex = 'Pick the exercise.';
  const sets = Math.round(+input.sets), reps = Math.round(+input.reps), timed = !!ex?.timed;
  if (!(sets >= 1 && sets <= 20)) errs.reps = 'Sets go from 1 to 20.';
  else if (!(reps >= 1 && reps <= (timed ? 3600 : 100))) errs.reps = timed ? 'Enter the seconds held, from 1 to 3600.' : 'Enter the reps, from 1 to 100.';
  const raw = input.load === '' || input.load == null ? 0 : +input.load, kg = input.unit === 'lb' ? raw * 0.45359237 : raw;
  if (!(Number.isFinite(kg) && kg >= 0 && kg <= 500)) errs.kg = `Enter a weight up to ${input.unit === 'lb' ? '1100 lb' : '500 kg'}, or leave it empty.`;
  const date = String(input.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errs.date = 'Pick the day.';
  else if (date > today) errs.date = "That day hasn't happened yet.";
  else if (Date.parse(today) - Date.parse(date) > 366 * 864e5) errs.date = 'Pick a day in the last year.';
  if (Object.keys(errs).length) return { errs };
  const time = /^\d{2}:\d{2}$/.test(input.time || '') ? input.time : null, kgR = kg ? Math.round(kg * 10) / 10 : null;
  const recs = [];
  for (let i = 0; i < sets; i++) recs.push({ v: MANUAL_SCHEMA, manual: true, date, time, ex: ex.id, name: ex.name, timed, reps: timed ? 0 : reps, seconds: timed ? reps : null, partial: 0, score: null, kg: timed ? null : kgR, cue: null, setNo: i + 1 });
  return { recs, sets, reps, kg: kgR };
}
// one calorie figure for typed-in sets, used by both the preview and the save, so they always agree:
// the first set has no rest before it, each later one counts `rest` seconds of rest
export function manualKcal(recs, kcalOf, rest = 90) {
  const each = recs.map((r, i) => { const k = kcalOf(r, i ? rest : 0); return k == null || !Number.isFinite(k) ? null : Math.round(k * 10) / 10; });
  return { each, total: each.reduce((a, k) => a + (k || 0), 0), known: each.some(k => k != null) };
}
