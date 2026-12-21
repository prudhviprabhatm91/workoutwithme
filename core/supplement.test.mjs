import test from 'node:test';
import assert from 'node:assert/strict';
import { goalNote, streak, streakWords, SUPP_GOAL } from './supplement.mjs';
test('creatine note is honest about calories, protein and fat', () => {
  const g = goalNote('creatine');
  assert.ok(g.daily);
  assert.match(g.long, /0 kcal/); assert.match(g.long, /no protein/); assert.match(g.long, /doesn't burn fat/); assert.match(g.long, /3 to 5 g/);
  assert.equal(goalNote('whey'), null);
  for (const [id, v] of Object.entries(SUPP_GOAL)) { assert.ok(v.short.length < 90, id); assert.ok(v.long.startsWith('For lean muscle and fat loss'), id); }
});
test('streak counts days in a row', () => {
  assert.deepEqual(streak(['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21'], '2026-12-21'), { n: 5, today: true });
  assert.deepEqual(streak(['2026-12-19', '2026-12-20'], '2026-12-21'), { n: 2, today: false });
  assert.deepEqual(streak(['2026-12-18', '2026-12-21'], '2026-12-21'), { n: 1, today: true });
  assert.deepEqual(streak(['2026-12-10'], '2026-12-21'), { n: 0, today: false });
  assert.deepEqual(streak(['2026-12-31', '2027-01-01'], '2027-01-01'), { n: 2, today: true });
  assert.deepEqual(streak(['2024-02-28', '2024-02-29', '2024-03-01'], '2024-03-01').n, 3);
  assert.deepEqual(streak([], 'bad'), { n: 0, today: false });
});
test('streak words', () => {
  assert.equal(streakWords('Creatine', { n: 5, today: true }), 'Creatine: 5 days in a row.');
  assert.match(streakWords('Creatine', { n: 1, today: true }, true), /day 1\. It works through daily use/);
  assert.match(streakWords('Creatine', { n: 3, today: false }), /3 days in a row up to yesterday/);
  assert.equal(streakWords('Creatine', { n: 1, today: false }), 'You took creatine yesterday. Log it today to keep it going.');
  assert.match(streakWords('HMB', { n: 1, today: false }), /^You took HMB yesterday/);
  assert.equal(streakWords('Creatine', { n: 0, today: false }), '');
});
test('a daily streak keeps counting past the 35 days of saved meals (60 days)', () => {
  const days = []; const d = new Date('2026-10-23T00:00:00Z');
  for (let i = 0; i < 60; i++) { days.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
  assert.deepEqual(streak(days, '2026-12-21'), { n: 60, today: true });
});
