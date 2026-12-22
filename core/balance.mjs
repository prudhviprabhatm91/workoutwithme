// The day's calorie balance: what your body used (its normal day plus logged workouts) against what you ate.
// Pure: numbers in, numbers and words out. kcal everywhere.
// need: the normal day's burn from the profile (resting burn × activity outside training).
// workouts: [{ kcal, met }] for that day. A workout's kcal already includes the resting burn for those minutes,
// which the normal day counts too, so only the part above resting is added: kcal × (1 − 1 ÷ MET).
export const EVEN_BAND = 100; // within ±100 kcal reads as even: logs and estimates are not more exact than that
export function workoutExtra(workouts) {
  let gross = 0, extra = 0;
  for (const w of workouts || []) {
    const k = +w?.kcal; if (!(k > 0)) continue;
    const met = +w.met > 1 ? +w.met : 5;
    gross += k; extra += k * (1 - 1 / met);
  }
  return { gross: Math.round(gross), extra: Math.round(extra) };
}
// eaten: kcal logged that day, or null when nothing was logged. target: the goal's daily intake. floor: the safe minimum.
export function dayBalance({ need, eaten, workouts = [], target = null, floor = null }) {
  if (!(need > 0)) return null;
  const w = workoutExtra(workouts), used = Math.round(need + w.extra);
  if (eaten == null) return { need: Math.round(need), used, gross: w.gross, extra: w.extra, eaten: null, net: null, kind: 'none' };
  const net = Math.round(eaten - used), kind = Math.abs(net) <= EVEN_BAND ? 'even' : net < 0 ? 'deficit' : 'surplus';
  // the workout covered what was eaten above the normal day
  const covered = w.extra > 0 && eaten > need + EVEN_BAND && net <= EVEN_BAND;
  const low = floor > 0 && eaten < floor;
  return { need: Math.round(need), used, gross: w.gross, extra: w.extra, eaten: Math.round(eaten), net, kind, covered, low, target: target > 0 ? Math.round(target) : null, floor: floor > 0 ? Math.round(floor) : null };
}
const n0 = v => Math.round(Math.abs(v)).toLocaleString('en-IN');
// one calm headline and one line about tomorrow
export function balanceWords(b, { evening = false } = {}) {
  if (!b) return { head: 'Add your age, height and weight in Profile to see what your body needs each day.', next: '' };
  if (b.kind === 'none') return { head: `Your body uses about ${n0(b.used)} kcal today${b.extra ? `, with ${n0(b.extra)} from your workouts` : ''}. Log your meals to see your balance.`, next: '' };
  let head;
  if (b.kind === 'even') head = b.covered ? `Even day. Your workout made up for the extra food, so you're about level.` : `Even day. You ate about what your body used.`;
  else if (b.kind === 'deficit') head = evening ? `${n0(b.net)} kcal under what your body used today.${b.low ? '' : ' That deficit is what slowly burns fat.'}` : `So far you're ${n0(b.net)} kcal under what your body uses today.`;
  else head = evening ? `${n0(b.net)} kcal over what your body used today.` : `So far you're ${n0(b.net)} kcal over what your body uses today.`;
  let next = '';
  if (b.low && evening) next = `You've eaten less than ${n0(b.floor)} kcal, the least that keeps your muscle and energy safe. A protein-rich meal now is a good idea.`;
  else if (b.target && (b.kind === 'surplus' || b.kind === 'even')) next = `No stress. Tomorrow, eating your target of about ${n0(b.target)} kcal gives you a gentle deficit of about ${n0(b.need - b.target)} kcal, even before a workout.`;
  else if (b.kind === 'deficit' && b.target && b.eaten < b.target - EVEN_BAND && !evening) next = `You still have about ${n0(b.target - b.eaten)} kcal of your target to eat today.`;
  return { head, next };
}
