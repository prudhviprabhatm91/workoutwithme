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
