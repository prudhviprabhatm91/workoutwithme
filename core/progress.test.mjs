import test from 'node:test'; import assert from 'node:assert/strict';
import { prPace, prWeek, prCount, prToday } from './progress.mjs';
const cut = { cut: true }, recomp = { cut: true, slowOk: true }, gain = { gain: true }, keep = {};
test('no verdict before there is a trend', () => {
  assert.equal(prPace({ goal: cut, weighins: 1 }).key, 'start');
  assert.equal(prPace({ goal: cut, weighins: 4, spanDays: 6, ratePct: -2 }).key, 'early');
  assert.equal(prPace({ goal: cut, weighins: 6, spanDays: 20, ratePct: null }).key, 'early');
});
test('fat loss pace', () => {
  const v = r => prPace({ goal: cut, weighins: 8, spanDays: 28, ratePct: r });
  assert.equal(v(-1.5).key, 'fast'); assert.equal(v(-1.5).tone, 'warn');
  assert.equal(v(-0.7).key, 'good'); assert.equal(v(-0.4).key, 'good');
  assert.equal(v(-0.2).key, 'slow');
  assert.equal(v(0).key, 'flat'); assert.equal(v(0.5).key, 'up');
});
test('slow loss is fine while building muscle', () => {
  const r = prPace({ goal: recomp, weighins: 8, spanDays: 28, ratePct: -0.2 });
  assert.equal(r.key, 'good'); assert.equal(r.label, 'Slow and steady');
});
test('gaining and keeping weight', () => {
  const g = r => prPace({ goal: gain, weighins: 8, spanDays: 28, ratePct: r }).key, k = r => prPace({ goal: keep, weighins: 8, spanDays: 28, ratePct: r }).key;
  assert.equal(g(0.3), 'good'); assert.equal(g(0.9), 'fast'); assert.equal(g(-0.2), 'flat');
  assert.equal(k(0.1), 'good'); assert.equal(k(-0.1), 'good'); assert.equal(k(0.5), 'up'); assert.equal(k(-0.5), 'down');
});
test('every verdict has a label and a plain next step', () => {
  for (const goal of [cut, recomp, gain, keep]) for (const r of [-2, -0.8, -0.2, 0, 0.3, 1]) { const v = prPace({ goal, weighins: 8, spanDays: 28, ratePct: r }); assert.ok(v.label && v.tip.length > 20 && ['good', 'info', 'warn'].includes(v.tone)); }
});
test('last 7 days rows', () => {
  const rows = prWeek({ trained: 4, foodDays: 5, calOk: 4, protOk: 2, waterDays: 0, watOk: 0, weighins: 1 });
  const by = Object.fromEntries(rows.map(r => [r.key, r]));
  assert.deepEqual(rows.map(r => r.key), ['train', 'cal', 'prot', 'water', 'weigh']);
  assert.equal(by.train.tone, 'good'); assert.equal(prCount(by.train), '4 days');
  assert.equal(by.cal.tone, 'good'); assert.equal(prCount(by.cal), '4 of 5');
  assert.equal(by.prot.tone, 'info');
  assert.equal(by.water.tone, 'none'); assert.equal(prCount(by.water), '–');
  assert.equal(by.weigh.tone, 'info'); assert.equal(prCount(by.weigh), '1 time');
});
test('empty week is safe', () => {
  const rows = prWeek();
  assert.equal(rows.length, 5); assert.equal(rows[0].tone, 'warn'); assert.equal(prCount(rows[0]), '0 days');
  assert.equal(prWeek({ trained: 1 }, { trainTarget: 2 })[0].aim, 'Aim: 2 or more days a week');
});
test('today on Home counts every saved set, typed or from the camera', () => {
  const d = '2026-12-24', y = '2026-12-23';
  const sets = [40, 70, 100, 130, 150].map(kg => ({ date: d, ex: 'pendsquat', reps: 12, kg, manual: true, kcal: 28 }))
    .concat([{ date: d, ex: 'squat', reps: 10, kcal: 8 }, { date: y, ex: 'bench', reps: 10, kcal: 8 }, { date: d, ex: 'walk', timed: true, mins: true, seconds: 1200, kcal: 90 }]);
  const t = prToday({ sets, date: d, isMin: r => !!r.mins });
  assert.equal(t.n, 6); assert.equal(t.mins, 20); assert.equal(t.setKcal, 5 * 28 + 8 + 90); assert.equal(t.progKcal, 0);
});
test('a program marked done counts on Home, with an estimate only when no sets were saved', () => {
  const d = '2026-12-24', workouts = [{ date: d, name: 'Legs day', min: 45 }, { date: d, kind: 'activity', name: 'Walk', min: 30, kcal: 120 }];
  const alone = prToday({ workouts, date: d, progKcalMin: 8 });
  assert.equal(alone.n, 0); assert.deepEqual(alone.progs, [{ name: 'Legs day', min: 45 }]); assert.equal(alone.progKcal, 360);
  const withSets = prToday({ sets: [{ date: d, ex: 'squat', reps: 10, kcal: 8 }], workouts, date: d, progKcalMin: 8 });
  assert.equal(withSets.progKcal, 0); assert.equal(withSets.setKcal, 8);
  assert.equal(prToday({ workouts, date: d }).progKcal, 0);
});
