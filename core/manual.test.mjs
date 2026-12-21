import test from 'node:test';
import assert from 'node:assert/strict';
import { buildManualSets } from './manual.mjs';
const ex = { id: 'goblet', name: 'Goblet squat' };
test('3 sets of 10 at 35 lb', () => { const r = buildManualSets({ ex, sets: 3, reps: 10, load: 35, unit: 'lb', date: '2026-12-21', time: '18:30' }, '2026-12-21'); assert.equal(r.recs.length, 3); assert.equal(r.recs[0].kg, 15.9); assert.ok(r.recs.every(x => x.manual && x.reps === 10 && x.v === 1 && x.time === '18:30')); });
test('timed hold', () => { const r = buildManualSets({ ex: { id: 'plank', name: 'Plank', timed: true }, sets: 2, reps: 40, date: '2026-12-21' }, '2026-12-21'); assert.equal(r.recs[0].seconds, 40); assert.equal(r.recs[0].kg, null); });
test('checks', () => { const e = buildManualSets({ ex: null, sets: 0, reps: 0, load: -3, date: '2030-01-01' }, '2026-12-21').errs; assert.ok(e.ex && e.reps && e.kg && e.date); });
