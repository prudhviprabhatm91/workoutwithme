import test from 'node:test';
import assert from 'node:assert/strict';
import { foodIconOf, PLATE } from './foodicon.mjs';

const ic = (name, grp = 'Fruit') => foodIconOf({ name, grp });

test('tea and other drinks never show an apple', () => {
  assert.equal(ic('Tea with milk and sugar', 'Drinks'), '🍵');
  assert.equal(ic('Green tea', 'Drinks'), '🍵');
  assert.equal(ic('Hot tea (Garam Chai)', 'More foods'), '🍵');
  assert.equal(ic('Coffee with milk and sugar', 'Drinks'), '☕');
});

test('a fruit with no emoji of its own gets the plain plate, not an apple', () => {
  for (const n of ['Papaya', 'Chikoo / sapota', 'Jackfruit', 'Custard apple (sitaphal)', 'Litchi', 'Amla (Indian gooseberry)', 'Guava'])
    assert.notEqual(ic(n), '🍎', n);
  assert.equal(ic('Papaya'), PLATE);
  assert.equal(ic('Custard apple (sitaphal)'), PLATE);
});

test('foods that have their own emoji get it', () => {
  assert.equal(ic('Apple'), '🍎');
  assert.equal(ic('Pineapple'), '🍍');
  assert.equal(ic('Kiwi'), '🥝');
  assert.equal(ic('Strawberries'), '🍓');
  assert.equal(ic('Banana'), '🍌');
  assert.equal(ic('Lemon'), '🍋');
  assert.equal(ic('Coconut water', 'Drinks'), '🥥');
});

test('dishes are named by the dish, not one ingredient', () => {
  assert.equal(ic('Lemon rice', 'Rice dishes'), '🍚');
  assert.equal(ic('Tomato soup', 'Soups, salads and bowls'), '🍲');
  assert.equal(ic('Coconut chutney', 'Extras'), '🫙');
  assert.equal(ic('Butter chicken', 'Chicken, meat, fish'), '🍗');
  assert.equal(ic('Peanut butter', 'Nuts and seeds'), '🥜');
  assert.equal(ic('Chicken biryani', 'Rice dishes'), '🍗');
});

test('groups whose picture is one food fall back to the plate', () => {
  assert.equal(ic('Bottle gourd sabzi', 'Vegetables'), PLATE);
  assert.equal(ic('Mixture', 'Snacks'), PLATE);
  assert.equal(ic('Something new', 'More foods'), PLATE);
  assert.equal(ic('Plain kadhi', 'Dals and curries'), '🍛');
  assert.equal(foodIconOf(null), PLATE);
});

test('words inside other words do not pick the wrong picture', () => {
  assert.equal(ic('Plum (aloo bukhara)'), PLATE);
  assert.equal(ic('Gulab jamun', 'Sweets'), '🍬');
  assert.equal(ic('Jamun (black plum)'), '🫐');
  assert.equal(ic('Sweet corn (boiled)', 'Vegetables'), '🌽');
  assert.equal(ic('Sweet potato (boiled)', 'Vegetables'), '🍠');
});
