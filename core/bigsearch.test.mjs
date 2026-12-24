// Search stays quick and finds the right thing once the open food and exercise lists are added.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { search } from './search.mjs';
import { parseExtraFoods, parseExtraEx } from './extra.mjs';

const read = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
const FOODS = [];
for (const [f, src] of [['foods-indb.json', 'indb'], ['foods-usda.json', 'usda'], ['foods-off.json', 'off']]) FOODS.push(...parseExtraFoods(read(f), src, FOODS));
const EX = parseExtraEx(read('exercises-fedb.json'), []);
const FF = f => [[f.name, 1], [f.alias || '', 0.9], [f.grp, 0.6]];
const EF = e => [[e.name, 1], [e.g || '', 0.6]];

test('the data files load and keep their size', () => {
  assert.ok(FOODS.length > 10000, 'foods: ' + FOODS.length);
  assert.equal(new Set(FOODS.map(f => f.id)).size, FOODS.length, 'every food id is used once');
  assert.equal(new Set(FOODS.map(f => f.name.toLowerCase())).size, FOODS.length, 'no name twice');
  assert.ok(EX.length > 800, 'exercises: ' + EX.length);
});

test('common searches find the right dish or exercise', () => {
  const top = (list, q, fields) => search(list, q, fields)[0]?.name || '';
  assert.match(top(FOODS, 'tea', FF), /tea/i);
  assert.match(top(FOODS, 'paneer butter masala', FF), /paneer/i);
  assert.match(top(FOODS, 'biryani', FF), /biryani/i);
  assert.match(top(FOODS, 'greek yogurt', FF), /yogurt, greek|greek yog/i);
  assert.match(top(FOODS, 'pizza', FF), /pizza/i);
  assert.match(top(FOODS, 'nutella', FF), /nutella/i);
  assert.match(top(EX, 'deadlift', EF), /deadlift/i);
  assert.match(top(EX, 'lat pulldown', EF), /pulldown/i);
});

test('one search over everything stays fast on a phone', () => {
  const qs = ['chai', 'chiken curry', 'dosa', 'rajma rice', 'kheer', 'squat', 'bench press', 'plank'];
  // the app keeps one cache per list, so each name is prepared once, not on every key press
  const cf = new WeakMap(), ce = new WeakMap(); search(FOODS, 'a', FF, { cache: cf }); search(EX, 'a', EF, { cache: ce });
  const t0 = performance.now();
  for (const q of qs) { search(FOODS, q, FF, { cache: cf }); search(EX, q, EF, { cache: ce }); }
  const each = (performance.now() - t0) / qs.length;
  // a phone is a few times slower than this machine, so leave plenty of room under a tenth of a second
  assert.ok(each < 30, `each search took ${each.toFixed(1)} ms`);
});

test('every open-list exercise can be found by its name', () => {
  const cache = new WeakMap(), missed = [];
  for (const e of EX) if (!search(EX, e.name, EF, { cache }).slice(0, 10).includes(e)) missed.push(e.name);
  assert.deepEqual(missed, []);
});

test('a typo still finds open-list exercises', () => {
  const top = q => search(EX, q, EF)[0]?.name || '';
  assert.match(top('svend pres'), /svend press/i);
  assert.match(top('landmine jamer'), /landmine/i);
  assert.match(top('zercher sqats'), /zercher/i);
  assert.match(top('pallof pres'), /pallof/i);
});

test('cardio from the open list is timed in minutes, strength moves count reps', () => {
  const cardio = EX.filter(e => e.g === 'Cardio');
  assert.ok(cardio.length > 20 && cardio.every(e => e.mins && e.met > 0));
  assert.ok(EX.filter(e => e.g !== 'Cardio' && e.g !== 'Stretching and mobility').every(e => !e.timed));
});
