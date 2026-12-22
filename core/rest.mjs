// Rest between sets, the way a coach would set it: long after heavy compound lifts so strength comes back,
// shorter after isolation moves and holds, none after a cardio session timed in minutes.
// Based on the usual guidance: 2 to 3 min for heavy multi-joint lifts, 60 to 90 s for muscle-building work, 30 to 60 s for holds.
export const HEAVY = ['backsquat', 'frontsquat', 'deadlift', 'brdl', 'goodmorning', 'thrust', 'bench', 'bincline', 'bohp', 'brow', 'tbar', 'legpress', 'hack', 'hipthrustm'];
export const REST_MIN = 15, REST_MAX = 600;
export const clampRest = s => Math.min(REST_MAX, Math.max(REST_MIN, Math.round(s / 5) * 5));
// ex: { id, timed, mins }, compound: does it move several big joints, reps: reps in the set just done, own: the time the person chose last time for this exercise
export function restFor(ex, { compound = false, reps = 0, own = null } = {}) {
  if (!ex || ex.mins) return 0;
  if (own != null && Number.isFinite(+own) && +own > 0) return clampRest(+own);
  if (ex.timed) return 45;
  const low = reps > 0 && reps <= 5;
  if (HEAVY.includes(ex.id)) return low ? 180 : 150;
  if (compound) return low ? 120 : 90;
  return 60;
}
export const restWhy = (ex, opts = {}) => !ex || ex.mins ? '' : opts.own != null ? 'the time you chose last time' : ex.timed ? 'a hold' : HEAVY.includes(ex.id) ? 'a heavy lift that works several big muscles' : opts.compound ? 'a lift that works several muscles' : 'a lift for one muscle';
export const clockText = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
