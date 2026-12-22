import test from 'node:test';
import assert from 'node:assert/strict';
import { buildManualSets } from './manual.mjs';
const ex = { id: 'goblet', name: 'Goblet squat' };
test('3 sets of 10 at 35 lb', () => { const r = buildManualSets({ ex, sets: 3, reps: 10, load: 35, unit: 'lb', date: '2026-12-21', time: '18:30' }, '2026-12-21'); assert.equal(r.recs.length, 3); assert.equal(r.recs[0].kg, 15.9); assert.ok(r.recs.every(x => x.manual && x.reps === 10 && x.v === 1 && x.time === '18:30')); });
test('timed hold', () => { const r = buildManualSets({ ex: { id: 'plank', name: 'Plank', timed: true }, sets: 2, reps: 40, date: '2026-12-21' }, '2026-12-21'); assert.equal(r.recs[0].seconds, 40); assert.equal(r.recs[0].kg, null); });
test('checks', () => { const e = buildManualSets({ ex: null, sets: 0, reps: 0, load: -3, date: '2030-01-01' }, '2026-12-21').errs; assert.ok(e.ex && e.reps && e.kg && e.date); });

import { manualKcal } from './manual.mjs';
test('typed-in sets: preview and save use the same per-set sum with rest after every set', () => {
  const recs = [{ reps: 10 }, { reps: 10 }, { reps: 10 }];
  const kcalOf = (r, rest) => 10 + rest / 30; // 10 kcal of work plus 1 kcal per 30 s rest
  const r = manualKcal(recs, kcalOf);
  assert.deepEqual(r.each, [13, 13, 13]);
  assert.equal(r.total, 39); assert.equal(r.known, true);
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
test('each set keeps its own reps and weight', () => {
  const ex2 = { id: 'bench', name: 'Bench press' };
  const r = buildManualSets({ ex: ex2, rows: [{ reps: 12, load: 40 }, { reps: 10, load: 45 }, { reps: 8, load: '50' }, { reps: 6, load: '' }], unit: 'kg', date: '2026-12-21' }, '2026-12-21');
  assert.deepEqual(r.recs.map(x => [x.setNo, x.reps, x.kg]), [[1, 12, 40], [2, 10, 45], [3, 8, 50], [4, 6, null]]);
  assert.equal(r.sets, 4); assert.equal(r.reps, 36); assert.equal(r.kg, 50);
  const e = buildManualSets({ ex: ex2, rows: [{ reps: 10, load: 40 }, { reps: '', load: 40 }], date: '2026-12-21' }, '2026-12-21').errs;
  assert.equal(e.reps, 'Set 2: enter the reps, from 1 to 100.');
  assert.ok(buildManualSets({ ex: ex2, rows: Array.from({ length: 11 }, () => ({ reps: 5 })), date: '2026-12-21' }, '2026-12-21').errs.reps.includes('10'));
  assert.ok(buildManualSets({ ex: ex2, rows: [{ reps: 5, load: 900 }], date: '2026-12-21' }, '2026-12-21').errs.kg.startsWith('Set 1'));
  const h = buildManualSets({ ex: { id: 'plank', name: 'Plank', timed: true }, rows: [{ reps: 45, load: 20 }, { reps: 30 }], date: '2026-12-21' }, '2026-12-21');
  assert.deepEqual(h.recs.map(x => [x.seconds, x.kg]), [[45, null], [30, null]]);
});
test('your own calories replace the estimate and add up exactly', () => {
  assert.equal(ownKcal('250'), 250); assert.equal(ownKcal(''), null); assert.equal(ownKcal('0'), null); assert.equal(ownKcal('9000'), null);
  const s = splitOwnKcal([10, 20, 30], 120); assert.deepEqual(s, [20, 40, 60]);
  const e = splitOwnKcal([null, null, null], 100); assert.equal(Math.round(e.reduce((a, k) => a + k, 0) * 10) / 10, 100);
  assert.equal(splitOwnKcal([12.3], 77)[0], 77);
});
import { ownKcal, splitOwnKcal } from './manual.mjs';
