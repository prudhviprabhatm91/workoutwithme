import test from 'node:test';
import assert from 'node:assert/strict';
import { e1rm, oneMetKcal, romOf, liftMet, setBurn } from './burn.mjs';
const near = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) <= t, `${a} vs ${b}`);
test('epley', () => { near(e1rm(20, 10), 26.6667, 1e-3); assert.equal(e1rm(0, 5), 0); near(e1rm(20, 20), e1rm(20, 12)); });
test('one MET', () => { near(oneMetKcal({ kg: 80, cm: 170, age: 35, sex: 'Male' }), 1.4); near(oneMetKcal({ kg: 120 }), 2.1); assert.equal(oneMetKcal({}), null); });
test('travel', () => { assert.equal(romOf('Hammer curl'), 0.35); assert.equal(romOf('Goblet squat'), 0.5); assert.equal(romOf('Dumbbell bench press'), 0.45); });
test('MET by effort', () => {
  assert.equal(liftMet({ loadKg: 10, best1rm: 26.7 }).met, 3.5); assert.equal(liftMet({ loadKg: 16, best1rm: 26.7 }).met, 5); assert.equal(liftMet({ loadKg: 24, best1rm: 26.7 }).met, 6);
  assert.equal(liftMet({ loadKg: 30, reps: 4, compound: false }).met, 5); assert.equal(liftMet({ baseMet: 4 }).met, 4);
});
test('set burn', () => {
  const k1 = 1692.5 / 1440, r = setBurn({ oneMet: k1, met: 5, sets: 3, reps: 10, restSec: 180, loadKg: 16, rom: 0.5 });
  near(r.min, 4.5); near(r.lift, 5 * k1 * 4.5); assert.ok(r.work > 0 && r.work <= r.lift / 4); near(r.after, (r.lift + r.work) * 0.05);
  const big = setBurn({ oneMet: k1, met: 5, sets: 3, reps: 10, restSec: 180, loadKg: 400 }); near(big.work, big.lift / 4);
  assert.equal(setBurn({ oneMet: null, met: 5, reps: 10 }), null); assert.equal(setBurn({ oneMet: 1, met: 5, reps: 0 }), null);
});
