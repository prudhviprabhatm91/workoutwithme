import test from 'node:test'; import assert from 'node:assert/strict';
import { restFor, clampRest, clockText, restWhy } from './rest.mjs';
test('rest fits the kind of exercise', () => {
  assert.equal(restFor({ id: 'backsquat' }, { compound: true, reps: 8 }), 150);
  assert.equal(restFor({ id: 'deadlift' }, { compound: true, reps: 3 }), 180);
  assert.equal(restFor({ id: 'lunge' }, { compound: true, reps: 10 }), 90);
  assert.equal(restFor({ id: 'pushup' }, { compound: true, reps: 5 }), 120);
  assert.equal(restFor({ id: 'curl' }, { compound: false, reps: 12 }), 60);
  assert.equal(restFor({ id: 'plank', timed: true }), 45);
  assert.equal(restFor({ id: 'inclinewalk', timed: true, mins: true }), 0);
});
test('your own choice is kept, within sensible limits', () => {
  assert.equal(restFor({ id: 'curl' }, { own: 75 }), 75);
  assert.equal(restFor({ id: 'curl' }, { own: 2 }), 15);
  assert.equal(restFor({ id: 'curl' }, { own: 9999 }), 600);
  assert.equal(clampRest(92), 90);
  assert.equal(restWhy({ id: 'curl' }, { own: 75 }), 'the time you chose last time');
});
test('clock text', () => { assert.equal(clockText(90), '1:30'); assert.equal(clockText(5.2), '0:06'); assert.equal(clockText(-3), '0:00'); });
