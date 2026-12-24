import test from 'node:test';
import assert from 'node:assert/strict';
import { parseExtraFoods, cleanExtraFood, mergeResults, migrateAdopted, adoptFood, ADOPT_MAX, parseExtraEx, adoptEx, migrateAdoptedEx } from './extra.mjs';

const file = { v: 1, foods: [
  ['in_asc001', 'Hot tea (Garam Chai)', '1 tea cup', 210, 34, 0.8, 5.4, 1.1, 0],
  ['in_asc002', 'Idli', '1 piece', 40, 60, 2, 12, 0.2, 0.6],
  ['in_bad', 'Broken', '1 bowl', -5, 10, 1, 1, 1, 0],
  ['in_asc001', 'Repeat', '1 cup', 100, 10, 1, 1, 1, 0],
  ['in_x<1', 'Bad id', '1', 10, 1, 1, 1, 1, 0],
] };

test('extra foods are parsed, checked and do not repeat the app own foods', () => {
  const r = parseExtraFoods(file, 'indb', [{ id: 'idli', name: 'Idli' }]);
  assert.deepEqual(r.map(f => f.id), ['in_asc001']);
  assert.equal(r[0].grp, 'More foods'); assert.equal(r[0].extra, true); assert.equal(r[0].kcal, 34);
  assert.deepEqual(parseExtraFoods({ v: 2, foods: [] }, 'indb'), []);
  assert.deepEqual(parseExtraFoods(null, 'indb'), []);
});

test('names are cleaned of markup', () => {
  const f = cleanExtraFood({ id: 'in_a1', name: '<b>Tea</b>', serving: '1 cup', g: 100, kcal: 10, p: 0, c: 1, f: 0 }, 'indb');
  assert.equal(f.name, 'bTea/b');
});

test('the app own results come first, then extra ones, without repeats', () => {
  const a = [{ id: 'tea' }], b = [{ id: 'in_1' }, { id: 'tea' }, { id: 'in_2' }];
  assert.deepEqual(mergeResults(a, b).map(x => x.id), ['tea', 'in_1', 'in_2']);
  assert.equal(mergeResults(a, b, 2).length, 2);
});

test('saved copies: an empty or broken value becomes an empty v1 list', () => {
  assert.deepEqual(migrateAdopted(null), { v: 1, foods: [] });
  assert.deepEqual(migrateAdopted('junk'), { v: 1, foods: [] });
  assert.deepEqual(migrateAdopted({ v: 1, foods: [{ id: 'x' }] }), { v: 1, foods: [] });
});

test('a logged extra food is kept with its name and numbers', () => {
  const f = parseExtraFoods(file, 'indb')[0];
  let s = adoptFood(null, f);
  assert.equal(s.foods.length, 1); assert.equal(s.foods[0].name, 'Hot tea (Garam Chai)');
  s = adoptFood(s, f); assert.equal(s.foods.length, 1);
  // round trip through JSON, as localStorage does
  const back = migrateAdopted(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(back, s);
});

test('when full, copies still used by a log are kept', () => {
  let s = { v: 1, foods: [] };
  for (let i = 0; i < ADOPT_MAX; i++) s = adoptFood(s, { id: 'in_f' + i, name: 'F' + i, serving: '1', g: 10, kcal: 1, p: 0, c: 0, f: 0 });
  s = adoptFood(s, { id: 'in_new', name: 'New', serving: '1', g: 10, kcal: 1, p: 0, c: 0, f: 0 }, new Set(['in_f0']));
  assert.equal(s.foods.length, ADOPT_MAX);
  assert.ok(s.foods.some(x => x.id === 'in_f0')); assert.ok(!s.foods.some(x => x.id === 'in_f1')); assert.ok(s.foods.some(x => x.id === 'in_new'));
});

test('extra exercises: checked, no repeats of the app own, cardio is timed in minutes', () => {
  const j = { v: 1, ex: [
    ['fx_squat', 'Squat', 'Barbell', 'r', 'barbell', 'beginner', ['quads', 'glutes', 'nonsense'], ['Stand tall.']],
    ['fx_rowing', 'Rowing, Stationary', 'Cardio', 'm', 'machine', 'beginner', ['cardio'], []],
    ['fx_hold', 'Hamstring stretch', 'Stretching and mobility', 't', 'none', '', ['hams'], []],
  ] };
  const r = parseExtraEx(j, [{ name: 'Squat' }]);
  assert.deepEqual(r.map(e => e.id), ['fx_rowing', 'fx_hold']);
  assert.equal(r[0].mins, true); assert.equal(r[0].timed, true); assert.equal(r[0].more, true);
  assert.equal(r[1].timed, true); assert.ok(!r[1].mins);
  assert.deepEqual(parseExtraEx(j)[0].m, ['quads', 'glutes']);
  const s = adoptEx(null, r[0]);
  assert.deepEqual(migrateAdoptedEx(JSON.parse(JSON.stringify(s))), s);
  assert.equal(s.ex[0].mins, true);
});
