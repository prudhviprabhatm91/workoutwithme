// The Progress page in plain words: is the weight moving the way the goal wants, and how did the last 7 days go.
// Pure functions, no browser. Rates are % of body weight per week (negative = losing).
// Healthy pace guidance: losing 0.5 to 1% a week keeps muscle (Helms and others, 2014); lean gains are about
// 0.25 to 0.5% a week; anything within about 0.25% a week either way counts as steady.

// goal: { cut: true when the goal is to lose fat, gain: true when the goal adds weight, slowOk: true when slow loss is fine }
// weighins: how many weigh-ins, spanDays: days from the first to the last, ratePct: % a week or null
export function prPace({ goal = {}, weighins = 0, spanDays = 0, ratePct = null } = {}) {
  if (weighins < 2) return { key: 'start', tone: 'info', label: 'Getting started', tip: 'Weigh yourself 3 mornings a week. After about two weeks you will see your trend here.' };
  if (ratePct == null || spanDays < 14) return { key: 'early', tone: 'info', label: 'Too early to tell', tip: 'Keep weighing in a few mornings a week. A trend needs about two weeks, because water moves the scale day to day.' };
  const r = ratePct;
  if (goal.cut) {
    if (r < -1.2) return { key: 'fast', tone: 'warn', label: 'Losing too fast', tip: 'Eat about 200 kcal more a day, mostly protein, so you lose fat and keep your muscle.' };
    if (r <= -0.4) return { key: 'good', tone: 'good', label: 'On track', tip: 'This pace burns fat and keeps muscle. Keep doing what you are doing.' };
    if (r < -0.1) return goal.slowOk
      ? { key: 'good', tone: 'good', label: 'Slow and steady', tip: 'Slow loss is fine while you build muscle. Your waist and your lifts tell you more than the scale now.' }
      : { key: 'slow', tone: 'info', label: 'Slow but moving', tip: 'You are losing, just slowly. Check your portions and add a daily walk to speed it up a little.' };
    if (r <= 0.15) return { key: 'flat', tone: 'warn', label: 'Not moving', tip: 'Your weight has stayed about the same for weeks. Log every meal for a week to find where the extra comes from.' };
    return { key: 'up', tone: 'warn', label: 'Going up', tip: 'Your weight is rising while your goal is to lose. Log your meals for a week and compare them with your calorie target.' };
  }
  if (goal.gain) {
    if (r > 0.6) return { key: 'fast', tone: 'warn', label: 'Gaining fast', tip: 'Gaining this fast adds more fat than muscle. Eat about 200 kcal less a day.' };
    if (r >= 0.05) return { key: 'good', tone: 'good', label: 'On track', tip: 'A slow, steady gain like this is mostly muscle when you keep lifting.' };
    return { key: 'flat', tone: 'info', label: 'Not gaining yet', tip: 'Add a snack of about 300 kcal a day, like milk, nuts or yogurt, and keep lifting.' };
  }
  if (Math.abs(r) <= 0.25) return { key: 'good', tone: 'good', label: 'Steady', tip: 'Your weight is holding steady. Moving about 1 kg either way is normal.' };
  return r > 0
    ? { key: 'up', tone: 'info', label: 'Drifting up', tip: 'Your weight is creeping up. Eat a little closer to your calorie target on most days.' }
    : { key: 'down', tone: 'info', label: 'Drifting down', tip: 'Your weight is slowly dropping. Eat a little more if you want to stay where you are.' };
}

// one row for each habit in the last 7 full days. done and of are day counts; of is 0 when nothing was logged.
// a7: { trained, foodDays, calOk, protOk, waterDays, watOk, weighins }, trainTarget: training days you aim for each week
export function prWeek(a7 = {}, { trainTarget = 3 } = {}) {
  const tone = (done, of, aim) => (!of ? 'none' : done >= aim ? 'good' : done >= aim / 2 ? 'info' : 'warn');
  const n = x => (Number.isFinite(+x) ? Math.max(0, Math.round(+x)) : 0);
  const trained = n(a7.trained), food = n(a7.foodDays), wat = n(a7.waterDays), wi = n(a7.weighins);
  return [
    { key: 'train', label: 'Workouts', done: trained, of: trainTarget, unit: 'days', tone: trained >= trainTarget ? 'good' : trained ? 'info' : 'warn', aim: `Aim: ${trainTarget} or more days a week` },
    { key: 'cal', label: 'Calories on target', done: n(a7.calOk), of: food, unit: 'logged days', tone: tone(n(a7.calOk), food, Math.ceil(food * 0.7)), aim: food ? 'Close to your daily calorie target' : 'Log your meals in Food to see this' },
    { key: 'prot', label: 'Protein goal reached', done: n(a7.protOk), of: food, unit: 'logged days', tone: tone(n(a7.protOk), food, Math.ceil(food * 0.7)), aim: food ? 'At least 90% of your daily protein' : 'Log your meals in Food to see this' },
    { key: 'water', label: 'Water goal reached', done: n(a7.watOk), of: wat, unit: 'logged days', tone: tone(n(a7.watOk), wat, Math.ceil(wat * 0.7)), aim: wat ? 'At least 90% of your daily water' : 'Log your water to see this' },
    { key: 'weigh', label: 'Weigh-ins', done: wi, of: 3, unit: 'mornings', tone: wi >= 3 ? 'good' : wi ? 'info' : 'warn', aim: 'Aim: 3 mornings a week for a clear trend' }
  ];
}

// what the row shows on the right: "4 days" for workouts, "2 times" for weigh-ins, "3 of 5" for the rest, a dash when nothing was logged
export const prCount = row => {
  if (row.key === 'train') return `${row.done} ${row.done === 1 ? 'day' : 'days'}`;
  if (row.key === 'weigh') return `${row.done} ${row.done === 1 ? 'time' : 'times'}`;
  return row.of ? `${Math.min(row.done, row.of)} of ${row.of}` : '–';
};

// today's training for the Home workouts line, read from the saved journal so Home and Progress agree.
// sets and workouts are journal records; date is 'YYYY-MM-DD'; isMin(r) is true for cardio saved in minutes.
// A program marked "I did this workout today" has no sets, so when a day has no set calories it gets an estimate
// from its minutes: progKcalMin is the burn per minute of training (kcal), 0 when the profile has no weight.
export function prToday({ sets = [], workouts = [], date, isMin = () => false, progKcalMin = 0 } = {}) {
  let n = 0, sec = 0, setKcal = 0; const progs = [];
  for (const r of sets) if (r && r.date === date) { if (isMin(r)) sec += +r.seconds || 0; else n++; if (+r.kcal > 0) setKcal += +r.kcal; }
  for (const w of workouts) if (w && w.date === date && !w.kind) progs.push({ name: String(w.name || ''), min: +w.min > 0 ? +w.min : 0 });
  const progKcal = setKcal > 0 ? 0 : progs.reduce((a, p) => a + p.min, 0) * (+progKcalMin > 0 ? +progKcalMin : 0);
  return { n, mins: Math.round(sec / 60), setKcal, progs, progKcal };
}
