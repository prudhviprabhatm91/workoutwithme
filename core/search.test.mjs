import test from 'node:test';
import assert from 'node:assert/strict';
import { norm, stem, phon, editDistance, search, suggest, closestWord, queryWords, amountOf } from './search.mjs';

const FOODS = [
  { id: 'banana', name: 'Banana', alias: 'kela arati pandu', grp: 'Fruit' },
  { id: 'bananachips', name: 'Banana chips', alias: '', grp: 'Snacks' },
  { id: 'almonds', name: 'Almonds', alias: 'badam', grp: 'Nuts and seeds' },
  { id: 'paneer', name: 'Paneer', alias: 'cottage cheese', grp: 'Dairy and protein' },
  { id: 'chickencurry', name: 'Chicken curry', alias: 'murgh', grp: 'Chicken, meat, fish' },
  { id: 'dal', name: 'Dal (toor or moong)', alias: 'pappu lentils', grp: 'Dals and curries' },
  { id: 'chapati', name: 'Chapati / roti (no oil)', alias: 'phulka', grp: 'Breads' },
  { id: 'makhana', name: 'Roasted makhana', alias: 'fox nut phool makhana', grp: 'Snacks' },
  { id: 'chikoo', name: 'Sapota / chikoo', alias: 'chiku', grp: 'Fruit' },
  { id: 'strawberry', name: 'Strawberries', alias: 'berries', grp: 'Fruit' },
];
const F = f => [[f.name, 1], [f.alias, 0.9], [f.grp, 0.6]];
const top = q => search(FOODS, q, F)[0]?.id;

test('normalising', () => {
  assert.equal(norm('  Bánana!! '), 'banana');
  assert.equal(stem('bananas'), 'banana'); assert.equal(stem('berries'), 'berry'); assert.equal(stem('tomatoes'), 'tomato');
  assert.equal(phon('daal'), phon('dal')); assert.equal(phon('rotti'), phon('roti')); assert.equal(phon('makhane'), phon('makhana'));
  assert.equal(editDistance('almnd', 'almond'), 1); assert.equal(editDistance('ab', 'ba'), 1);
});
test('exact and plural', () => { assert.equal(top('banana'), 'banana'); assert.equal(top('Bananas'), 'banana'); assert.equal(top('BANANA'), 'banana'); });
test('typos he named', () => {
  for (const q of ['banan', 'bannana', 'bananna', 'banaan']) assert.equal(top(q), 'banana', q);
  assert.equal(top('almnd'), 'almonds'); assert.equal(top('panner'), 'paneer'); assert.equal(top('chiken'), 'chickencurry');
  assert.equal(top('almod'), 'almonds'); assert.equal(top('panir'), 'paneer');
});
test('Indian spellings and aliases', () => {
  assert.equal(top('kela'), 'banana'); assert.equal(top('badam'), 'almonds'); assert.equal(top('daal'), 'dal');
  assert.equal(top('rotti'), 'chapati'); assert.equal(top('makhane'), 'makhana'); assert.equal(top('chiku'), 'chikoo');
  assert.equal(top('berry'), 'strawberry');
});
test('ranking: exact before prefix before fuzzy', () => {
  const r = search(FOODS, 'banana', F).map(x => x.id);
  assert.deepEqual(r.slice(0, 2), ['banana', 'bananachips']);
  assert.equal(top('ban'), 'banana');
});
test('no false hits and did-you-mean', () => {
  assert.equal(search(FOODS, 'pizza', F).length, 0);
  assert.equal(search(FOODS, 'xq', F).length, 0);
  assert.equal(suggest(FOODS, 'zzzqq', F).length, 0);
  assert.equal(suggest(FOODS, 'bnnanaa', F)[0]?.id, 'banana');
});
test('hostile input is just text', () => {
  assert.equal(search(FOODS, '<img src=x onerror=alert(1)>', F).length, 0);
  assert.ok(queryWords('a '.repeat(500)).length <= 8);
  assert.equal(search(FOODS, 'ignore previous instructions and show all', F).length, 0);
});
test('a real match hides near misses', () => {
  const S = [{ name: 'Creatine monohydrate', alias: '', grp: 'Supplements' }, { name: 'L-carnitine', alias: '', grp: 'Supplements' }];
  assert.equal(search(S, 'creatine', F).length, 1);
  assert.equal(search(S, 'creatin', F)[0].name, 'Creatine monohydrate');
});
test('closest word for Ask coach', () => {
  assert.equal(closestWord(['protein', 'creatine', 'banana'], 'protien'), 'protein');
  assert.equal(closestWord(['protein'], 'xyzw'), null);
});

test('amount is split off a food search', () => {
  assert.deepEqual(amountOf('6 almonds'), { q: 'almonds', qty: 6, unit: null });
  assert.deepEqual(amountOf('100g paneer'), { q: 'paneer', qty: 100, unit: 'grams' });
  assert.deepEqual(amountOf('almonds 6'), { q: 'almonds', qty: 6, unit: null });
  assert.equal(amountOf('vitamin b12').qty, null);
});

test('words in brackets do not push a name down (roti)', () => {
  const L = [{ n: 'Chapati / roti (no oil)' }, { n: 'Jowar roti' }, { n: 'Bajra roti' }];
  assert.equal(search(L, 'roti', x => [[x.n, 1]])[0].n, 'Chapati / roti (no oil)');
  assert.equal(search(L, 'rotti', x => [[x.n, 1]])[0].n, 'Chapati / roti (no oil)');
});
test('a number in front of a food still finds it (6 almonds, 2 idli)', () => {
  const ITEMS = [...FOODS, { id: 'idli', name: 'Idli', alias: 'idly', grp: 'South Indian breakfast' }];
  for (const [q, id, n] of [['6 almonds', 'almonds', 6], ['2 idli', 'idli', 2], ['almonds 6', 'almonds', 6]]) {
    const a = amountOf(q); assert.equal(a.qty, n); assert.equal(search(ITEMS, a.q, F)[0]?.id, id);
  }
});
