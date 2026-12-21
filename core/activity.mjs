// Activities logged by hand (a walk after lunch, a run, a game). Pure functions: no DOM, no storage.
// MET values and codes from the 2024 Adult Compendium of Physical Activities.
// Stored in SI units: minutes, km, steps; dates as ISO yyyy-mm-dd, time as HH:MM.

export const ACTIVITY_SCHEMA = 1;
export const ACTIVITIES = [
  { id: 'walk', name: 'Walk', speeds: true, opts: [
    { id: 'easy', name: 'Easy, about 4 km/h', code: '17170', met: 3.0 },
    { id: 'moderate', name: 'Moderate, 4.5 to 5.5 km/h', code: '17190', met: 3.8 },
    { id: 'brisk', name: 'Brisk, 5.6 to 6.3 km/h', code: '17200', met: 4.8 },
    { id: 'verybrisk', name: 'Very brisk, 6.4 to 7.1 km/h', code: '17220', met: 5.5 },
    { id: 'incline', name: 'Uphill or incline, 1 to 5%', code: '17034', met: 5.3 },
    { id: 'steep', name: 'Steep uphill, 6 to 10%', code: '17035', met: 7.0 }] },
  { id: 'run', name: 'Run or jog', speeds: true, opts: [
    { id: 'jogwalk', name: 'Jog and walk mix', code: '12010', met: 6.0 },
    { id: 'jog', name: 'Jog, your own pace', code: '12020', met: 7.5 },
    { id: 'r8', name: 'Run, about 8 km/h', code: '12030', met: 8.5 },
    { id: 'r10', name: 'Run, about 10 km/h', code: '12050', met: 9.3 }] },
  { id: 'cycle', name: 'Cycle', opts: [
    { id: 'easy', name: 'Easy, under 16 km/h', code: '01010', met: 4.0 },
    { id: 'light', name: 'Leisure, 16 to 19 km/h', code: '01020', met: 6.8 },
    { id: 'moderate', name: 'Moderate, 19 to 22 km/h', code: '01030', met: 8.0 },
    { id: 'gym', name: 'Gym bike, general', code: '01200', met: 6.8 }] },
  { id: 'swim', name: 'Swim', opts: [
    { id: 'leisure', name: 'Leisure, not laps', code: '18310', met: 6.0 },
    { id: 'laps', name: 'Laps, slow', code: '18240', met: 5.8 },
    { id: 'fast', name: 'Laps, fast', code: '18230', met: 9.8 }] },
  { id: 'sport', name: 'Sport', opts: [
    { id: 'badminton', name: 'Badminton', code: '15030', met: 5.5 },
    { id: 'cricket', name: 'Cricket', code: '15150', met: 4.8 },
    { id: 'football', name: 'Football, casual', code: '15610', met: 7.0 },
    { id: 'basketball', name: 'Basketball', code: '15055', met: 7.5 },
    { id: 'tennis', name: 'Tennis', code: '15675', met: 6.8 },
    { id: 'tt', name: 'Table tennis', code: '15660', met: 4.0 },
    { id: 'volleyball', name: 'Volleyball', code: '15710', met: 4.0 }] },
  { id: 'yoga', name: 'Yoga or stretching', opts: [
    { id: 'hatha', name: 'Hatha or general yoga', code: '02150', met: 2.3 },
    { id: 'power', name: 'Power yoga', code: '02160', met: 4.0 },
    { id: 'stretch', name: 'Stretching', code: '02101', met: 2.3 }] },
  { id: 'other', name: 'Other', opts: [
    { id: 'elliptical', name: 'Cross trainer, moderate', code: '02048', met: 5.0 },
    { id: 'rower', name: 'Rowing machine, moderate', code: '02071', met: 5.0 },
    { id: 'light', name: 'Something light', code: '17250', met: 3.5 },
    { id: 'hard', name: 'Something hard', code: '02040', met: 7.5 }] }
];

export function activityOption(type, opt) {
  const a = ACTIVITIES.find(x => x.id === type); if (!a) return null;
  return { a, o: a.opts.find(x => x.id === opt) || a.opts[0] };
}
// pick the walking or running option from the speed, when distance and time are both known
export function optionFromSpeed(type, km, min) {
  if (!(km > 0) || !(min > 0)) return null;
  const v = km / (min / 60);
  if (type === 'walk') return v < 4.5 ? 'easy' : v < 5.6 ? 'moderate' : v < 6.4 ? 'brisk' : 'verybrisk';
  if (type === 'run') return v < 7 ? 'jog' : v < 9 ? 'r8' : 'r10';
  return null;
}
// kcal for the activity: MET × 3.5 mL O2 per kg per minute (kg × MET × minutes × 3.5 ÷ 200), the Compendium's standard
export function activityKcal({ kg, met, min }) { return kg > 0 && met > 0 && min > 0 ? met * 3.5 * kg / 200 * min : null; }

const clean = (v, n) => String(v ?? '').normalize('NFKC').replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '').replace(/https?:\/\/\S+|www\.\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, n);
// Checks what was typed and builds the record to store. today is yyyy-mm-dd on the phone.
export function buildActivity(input, today, kg) {
  const errs = {};
  const hit = activityOption(input.type, input.opt); if (!hit) errs.type = 'Pick what you did.';
  const min = +input.min, km = input.km === '' || input.km == null ? null : +input.km, steps = input.steps === '' || input.steps == null ? null : Math.round(+input.steps);
  if (!(min >= 1 && min <= 600)) errs.min = 'Enter the minutes, from 1 to 600.';
  if (km != null && !(km > 0 && km <= 200)) errs.km = 'Distance goes from 0.1 to 200 km, or leave it empty.';
  if (steps != null && !(steps > 0 && steps <= 100000)) errs.steps = 'Steps go from 1 to 100,000, or leave them empty.';
  const date = String(input.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errs.date = 'Pick the day.';
  else if (date > today) errs.date = "That day hasn't happened yet.";
  else if (Date.parse(today) - Date.parse(date) > 366 * 864e5) errs.date = 'Pick a day in the last year.';
  const time = /^\d{2}:\d{2}$/.test(input.time || '') ? input.time : null;
  if (Object.keys(errs).length) return { errs };
  let o = hit.o;
  if (hit.a.speeds && km && o.id !== 'incline' && o.id !== 'steep' && o.id !== 'jogwalk') { const s = optionFromSpeed(hit.a.id, km, min); if (s) o = hit.a.opts.find(x => x.id === s); }
  const kcal = activityKcal({ kg, met: o.met, min });
  const name = `${hit.a.name}: ${o.name.split(',')[0].toLowerCase()}`;
  return { rec: { v: ACTIVITY_SCHEMA, kind: 'activity', type: hit.a.id, opt: o.id, code: o.code, met: o.met, name, cat: 'Activity', date, time, min: Math.round(min), km: km != null ? Math.round(km * 100) / 100 : null, steps, kcal: kcal != null ? Math.round(kcal) : null, note: clean(input.note, 80) || null } };
}
// older or imported records to the current shape
export function migrateActivity(r) {
  if (!r || r.kind !== 'activity') return r;
  const out = { ...r }; if (!out.v) out.v = 1;
  return out;
}
// kcal from activities on one day
export function activityKcalOn(records, date) { return (records || []).filter(r => r && r.kind === 'activity' && r.date === date).reduce((a, r) => a + (+r.kcal || 0), 0); }
