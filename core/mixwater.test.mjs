import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MIX_WATER, AS_WATER, mixPrefs, mixFor, mixWaterMl, mixSet } from './mixwater.mjs';
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const SUPP = [...HTML.matchAll(/^  \['([a-z0-9]+)', '([^']+)', '([^']+)', [\d.]+, [\d.]+, [\d.]+, [\d.]+, [\d.]+, [\d.]+, '(Supplements|Dairy and protein)'/gm)].map(m => ({ id: m[1], name: m[2], serving: m[3], grp: m[4] }));

test('every id with a water amount is a food in the app', () => {
  for (const id of [...Object.keys(MIX_WATER), ...Object.keys(AS_WATER)]) assert.ok(SUPP.some(f => f.id === id), id);
});
test('powders and drinks mixed in water have an amount; tablets, capsules and milk shakes have none', () => {
  for (const f of SUPP.filter(f => f.grp === 'Supplements')) {
    const pill = /tablet|capsule|\bshot\b|1 dose/i.test(f.name + ' ' + f.serving), has = f.id in MIX_WATER || f.id in AS_WATER;
    if (pill) assert.ok(!has, `${f.name} is a pill or shot`);
    if (/scoop|sachet|tablespoon/.test(f.serving) || /powder|protein|creatine|electrolyte|husk/i.test(f.name)) assert.ok(has, `${f.name} needs water`);
  }
  assert.equal(mixFor('wheymilk'), null); assert.equal(mixFor('multivit'), null);
  assert.equal(MIX_WATER.creatine, 750);
});
test('amounts and turning it off are remembered per supplement', () => {
  assert.equal(mixWaterMl('creatine', 1, null), 750);
  assert.equal(mixWaterMl('creatine', 2, null), 750, 'two scoops still go in one shake');
  let p = mixSet(null, 'creatine', { ml: 500 }); assert.equal(mixWaterMl('creatine', 1, p), 500);
  p = mixSet(p, 'whey', { on: false }); assert.equal(mixWaterMl('whey', 1, p), 0); assert.equal(mixWaterMl('creatine', 1, p), 500);
  assert.equal(mixWaterMl('whey', 1, p, { on: true, ml: 300 }), 300, 'the sheet can switch it on for one log');
  assert.deepEqual(mixPrefs(JSON.parse(JSON.stringify(p))), p);
});
test('ORS counts its own made-up litre, per serving, and adds nothing on top', () => {
  assert.equal(mixFor('ors').kind, 'self');
  assert.equal(mixWaterMl('ors', 1, null), 1000); assert.equal(mixWaterMl('ors', 0.5, null), 500);
  assert.equal(mixWaterMl('ors', 1, mixSet(null, 'ors', { on: false })), 0);
  assert.equal(mixFor('ors', mixSet(null, 'ors', { ml: 50 })).ml, 1000);
});
test('bad saved values are ignored', () => {
  const p = mixPrefs({ v: 1, items: { creatine: { ml: -5 }, whey: { ml: 99999 }, nope: { ml: 100 }, bcaa: 'x' } });
  assert.equal(mixWaterMl('creatine', 1, p), 750); assert.equal(mixWaterMl('whey', 1, p), 250); assert.ok(!('nope' in p.items));
  assert.deepEqual(mixPrefs('junk'), { v: 1, items: {} });
});
