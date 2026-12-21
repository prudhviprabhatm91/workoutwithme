import test from 'node:test';
import assert from 'node:assert/strict';
import { piecesPerServing, modesFor, toServings, fromServings, checkAmount, servingWords, amountWords } from './portion.mjs';
const almonds = { serving: '10 nuts', g: 14, kcal: 82 }, dal = { serving: '1 bowl', g: 150 }, pista = { serving: '30 g, about 50', g: 30 }, banana = { serving: '1 medium', g: 118 }, roti = { serving: '1 piece', g: 40 }, jamun = { serving: '1 cup, about 20', g: 135 };
test('which foods are counted', () => {
  assert.equal(piecesPerServing('10 nuts'), 10); assert.equal(piecesPerServing('2 pieces'), 2); assert.equal(piecesPerServing('1 medium'), 1);
  assert.equal(piecesPerServing('30 g, about 50'), 50); assert.equal(piecesPerServing('1 cup, about 20'), 20);
  for (const s of ['1 scoop', '1 tablet', '1 bowl', '1 cup', '100 g', '1 tablespoon', '1 glass', '250 ml', '']) assert.equal(piecesPerServing(s), null, s);
  assert.deepEqual(modesFor(almonds), ['pieces', 'servings', 'grams']); assert.deepEqual(modesFor(dal), ['servings', 'grams']);
});
test('6 almonds = 0.6 serving', () => {
  assert.equal(toServings(almonds, 'pieces', 6), 0.6); assert.equal(Math.round(almonds.kcal * toServings(almonds, 'pieces', 6)), 49);
  assert.equal(fromServings(almonds, 'pieces', 0.6), 6); assert.equal(checkAmount(almonds, 'pieces', 6).n, 0.6);
});
test('grams and servings', () => {
  assert.equal(toServings(dal, 'grams', 75), 0.5); assert.equal(fromServings(dal, 'grams', 2), 300);
  assert.equal(toServings(banana, 'pieces', 2), 2); assert.equal(toServings(roti, 'pieces', 3), 3); assert.equal(toServings(pista, 'pieces', 25), 0.5);
  assert.equal(toServings(dal, 'pieces', 2), null);
});
test('checks', () => {
  assert.equal(checkAmount(almonds, 'pieces', 0).ok, false); assert.equal(checkAmount(almonds, 'pieces', 'abc').ok, false);
  assert.equal(checkAmount(almonds, 'pieces', 500).ok, false); assert.equal(checkAmount(dal, 'grams', 1).ok, false);
  assert.equal(checkAmount(dal, 'servings', 1.5).n, 1.5);
});
test('words', () => {
  assert.equal(servingWords(almonds), '1 serving = 10 nuts, about 14 g. 1 piece is about 1.4 g');
  assert.equal(servingWords(pista), '1 serving = 30 g (about 50 pieces). 1 piece is about 0.6 g');
  assert.equal(amountWords(almonds, { mode: 'pieces', qty: 6, n: 0.6 }), '6 pieces'); assert.equal(amountWords(dal, { n: 1.5 }), '1.5 × 1 bowl');
  assert.equal(servingWords(jamun), '1 serving = 1 cup (about 20 pieces), about 135 g. 1 piece is about 6.8 g');
});
