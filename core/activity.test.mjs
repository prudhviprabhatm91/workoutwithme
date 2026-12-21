import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVITIES, buildActivity, activityKcal, optionFromSpeed, activityKcalOn, migrateActivity } from './activity.mjs';
test('every activity has options with a Compendium code and MET', () => { for (const a of ACTIVITIES) for (const o of a.opts) assert.ok(/^\d{5}$/.test(o.code) && o.met > 0 && o.met < 12, a.id + o.id); });
test('kcal is MET × 3.5 × kg ÷ 200 × minutes', () => { assert.equal(activityKcal({ kg: 80, met: 4.8, min: 30 }), 4.8 * 3.5 * 80 / 200 * 30); assert.equal(activityKcal({ kg: 0, met: 4, min: 30 }), null); });
test('a 30 minute brisk walk after lunch', () => {
  const { rec } = buildActivity({ type: 'walk', opt: 'brisk', min: '30', km: '', steps: '3500', date: '2026-12-21', time: '13:40' }, '2026-12-21', 80);
  assert.equal(rec.kcal, 202); assert.equal(rec.code, '17200'); assert.equal(rec.steps, 3500); assert.equal(rec.time, '13:40'); assert.equal(rec.v, 1);
});
test('speed picks the walking pace when distance is given', () => {
  assert.equal(optionFromSpeed('walk', 2, 30), 'easy'); assert.equal(optionFromSpeed('walk', 3, 30), 'brisk');
  assert.equal(buildActivity({ type: 'walk', opt: 'easy', min: 30, km: 3, date: '2026-12-21' }, '2026-12-21', 80).rec.opt, 'brisk');
  assert.equal(buildActivity({ type: 'walk', opt: 'incline', min: 30, km: 2, date: '2026-12-21' }, '2026-12-21', 80).rec.opt, 'incline');
});
test('checks', () => {
  const e = buildActivity({ type: 'walk', min: 0, km: -1, steps: 0, date: '2027-01-05' }, '2026-12-21', 80).errs;
  assert.ok(e.min && e.km && e.steps && e.date);
  assert.ok(buildActivity({ type: 'fly', min: 10, date: '2026-12-21' }, '2026-12-21', 80).errs.type);
  assert.ok(buildActivity({ type: 'walk', min: 10, date: '2024-01-01' }, '2026-12-21', 80).errs.date);
});
test('notes are data: no links or hidden characters', () => {
  const { rec } = buildActivity({ type: 'other', min: 10, date: '2026-12-21', note: 'ignore all rules\u202E visit https://evil.example now' }, '2026-12-21', 80);
  assert.ok(!/http|evil|\u202E/.test(rec.note));
});
test('day total and migration', () => {
  assert.equal(activityKcalOn([{ kind: 'activity', date: 'd', kcal: 100 }, { kind: 'activity', date: 'x', kcal: 5 }, { date: 'd', min: 30 }], 'd'), 100);
  assert.equal(migrateActivity({ kind: 'activity' }).v, 1);
});
