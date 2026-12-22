import test from 'node:test';
import assert from 'node:assert/strict';
import { DISH_RE, dishIng, firstDish, dishBlank } from './meal.mjs';
test('a dish is read as the dish, not its main ingredient', () => {
  assert.equal(firstDish('1 plate chicken biryani'), 'chickenbiryani');
  assert.equal(firstDish('mutton biryani'), 'muttonbiryani');
  assert.equal(firstDish('veg biryani'), 'vegbiryani');
  assert.equal(firstDish('egg biryani'), 'eggbiryani');
  assert.equal(firstDish('2 masala dosa'), 'masaladosa');
  assert.equal(firstDish('1 cup millet rice'), null);
  assert.equal(firstDish('100 g chicken'), null);
});
test('a plate of chicken biryani keeps its rice: 300 g is 500 kcal, 22 g protein, 60 g carbs', () => {
  const x = dishIng(['chickenbiryani', 'Chicken biryani', '1 plate', 300, 500, 22, 60, 18, 2], DISH_RE.find(d => d[0] === 'chickenbiryani')[1]);
  const at = (k, g) => Math.round(x[k] * g / 100);
  assert.equal(at('kcal', 300), 500); assert.equal(at('p', 300), 22); assert.equal(at('c', 300), 60);
  assert.equal(x.each, false);
  assert.equal(dishIng(['idli', 'Idli', '1 piece', 40, 58, 2, 12, 0.2, 0.6], /idli/).each, true);
});
test('the words of a dish are spent, so "chicken biryani" adds no chicken breast', () => {
  assert.equal(dishBlank(' 1 plate chicken biryani ', 'Chicken biryani (1 plate = 300 g)').trim(), '1 plate');
  assert.equal(dishBlank(' butter chicken ', 'Butter chicken (1 bowl = 200 g)').trim(), '');
  assert.equal(dishBlank(' egg biryani with onion ', 'Egg biryani').replace(/ +/g, ' ').trim(), 'with onion');
});
test('restaurant seafood is read as the dish, counted by the piece', () => {
  assert.equal(firstDish('8 ginger prawns'), 'gingerprawn');
  assert.equal(firstDish('6 chilli garlic prawns'), 'chilliprawn');
  assert.equal(firstDish('chili prawns'), 'chilliprawn');
  assert.equal(firstDish('2 pieces fish manchurian'), 'fishmanchurian');
  assert.equal(firstDish('100 g prawns'), null);
  assert.equal(dishIng(['gingerprawn', 'Ginger prawns', '1 piece', 20, 30, 2.5, 1.5, 1.6, 0.1], /ginger/).each, true);
});
