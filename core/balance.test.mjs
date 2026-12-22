import test from 'node:test';
import assert from 'node:assert/strict';
import { workoutExtra, dayBalance, balanceWords } from './balance.mjs';
test('only the part of a workout above resting is added', () => {
  assert.deepEqual(workoutExtra([{ kcal: 400, met: 6 }, { kcal: 100, met: 5 }, { kcal: null }]), { gross: 500, extra: 413 });
});
test('a workout that covers extra food reads as even', () => {
  const b = dayBalance({ need: 2800, eaten: 3100, workouts: [{ kcal: 360, met: 6 }], target: 2240, floor: 2360 });
  assert.equal(b.used, 3100); assert.equal(b.net, 0); assert.equal(b.kind, 'even'); assert.equal(b.covered, true);
  const w = balanceWords(b, { evening: true }); assert.match(w.head, /workout made up for the extra food/); assert.match(w.next, /Tomorrow.*2,240.*560/);
});
test('deficit and surplus', () => {
  const d = dayBalance({ need: 2800, eaten: 2200, workouts: [], target: 2240, floor: 1500 });
  assert.equal(d.kind, 'deficit'); assert.equal(d.net, -600); assert.match(balanceWords(d, { evening: true }).head, /^600 kcal under/);
  const s = dayBalance({ need: 2800, eaten: 3300, workouts: [], target: 2240 });
  assert.equal(s.kind, 'surplus'); assert.match(balanceWords(s, { evening: true }).head, /^500 kcal over/);
});
test('nothing eaten yet, and eating under the safe floor', () => {
  const n = dayBalance({ need: 2800, eaten: null, workouts: [{ kcal: 400, met: 6 }] });
  assert.equal(n.kind, 'none'); assert.match(balanceWords(n).head, /Log your meals/);
  const l = dayBalance({ need: 2800, eaten: 900, target: 2240, floor: 1500 });
  assert.equal(l.low, true); assert.match(balanceWords(l, { evening: true }).next, /less than 1,500/);
  assert.doesNotMatch(balanceWords(l, { evening: true }).head, /burns fat/);
});
test('no profile gives the set-up line', () => { assert.equal(dayBalance({ need: 0, eaten: 100 }), null); assert.match(balanceWords(null).head, /Profile/); });
