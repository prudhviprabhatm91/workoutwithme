import test from 'node:test';
import assert from 'node:assert/strict';
import { buildManualSets } from './manual.mjs';
const ex = { id: 'goblet', name: 'Goblet squat' };
test('3 sets of 10 at 35 lb', () => { const r = buildManualSets({ ex, sets: 3, reps: 10, load: 35, unit: 'lb', date: '2026-12-21', time: '18:30' }, '2026-12-21'); assert.equal(r.recs.length, 3); assert.equal(r.recs[0].kg, 15.9); assert.ok(r.recs.every(x => x.manual && x.reps === 10 && x.v === 1 && x.time === '18:30')); });
test('timed hold', () => { const r = buildManualSets({ ex: { id: 'plank', name: 'Plank', timed: true }, sets: 2, reps: 40, date: '2026-12-21' }, '2026-12-21'); assert.equal(r.recs[0].seconds, 40); assert.equal(r.recs[0].kg, null); });
test('checks', () => { const e = buildManualSets({ ex: null, sets: 0, reps: 0, load: -3, date: '2030-01-01' }, '2026-12-21').errs; assert.ok(e.ex && e.reps && e.kg && e.date); });

import { manualKcal } from './manual.mjs';
test('typed-in sets: preview and save use the same per-set sum with rest after the first set', () => {
  const recs = [{ reps: 10 }, { reps: 10 }, { reps: 10 }];
  const kcalOf = (r, rest) => 10 + rest / 30; // 10 kcal of work plus 1 kcal per 30 s rest
  const r = manualKcal(recs, kcalOf);
  assert.deepEqual(r.each, [10, 13, 13]);
  assert.equal(r.total, 36); assert.equal(r.known, true);
  assert.equal(manualKcal(recs, () => null).known, false);
});

import { durText } from './manual.mjs';
test('cardio in minutes is one session, no weight', () => {
  const ex = { id: 'inclinewalk', name: 'Incline treadmill walk', timed: true, mins: true };
  const r = buildManualSets({ ex, sets: 3, reps: 25, load: 40, unit: 'kg', date: '2026-12-21' }, '2026-12-21');
  assert.equal(r.recs.length, 1); assert.equal(r.recs[0].seconds, 1500); assert.equal(r.recs[0].mins, true); assert.equal(r.recs[0].kg, null); assert.equal(r.min, 25);
  assert.ok(buildManualSets({ ex, reps: 0, date: '2026-12-21' }, '2026-12-21').errs.reps.includes('minutes'));
  assert.ok(buildManualSets({ ex, reps: 700, date: '2026-12-21' }, '2026-12-21').errs.reps);
  assert.equal(buildManualSets({ ex: { id: 'rower', name: 'Rowing machine', mins: true }, reps: 12.5, date: '2026-12-21' }, '2026-12-21').recs[0].seconds, 750);
});
test('durations read naturally', () => {
  assert.equal(durText(45), '45 s'); assert.equal(durText(720), '12 min'); assert.equal(durText(750), '12 min 30 s'); assert.equal(durText(3900), '1 h 5 min');
});
