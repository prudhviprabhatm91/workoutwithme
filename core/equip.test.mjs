// Guards the equipment group of every exercise: a move must sit under the gear it really needs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { exGroup, EX_GEAR, parseExtraEx, migrateAdoptedEx } from './extra.mjs';

const FEDB = JSON.parse(fs.readFileSync(new URL('../data/exercises-fedb.json', import.meta.url)));
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const GROUPS = JSON.parse(HTML.match(/const GROUPS = (\[[^\]]*\]);/)[1].replace(/'/g, '"'));
const APP = [...HTML.matchAll(/EX\('([a-z0-9_]+)', '([^']+)', '([^']+)'/g)].map(m => ({ id: m[1], g: m[2], name: m[3] }));
const ALL = parseExtraEx(FEDB, []);
const groupOf = name => (ALL.find(e => e.name === name) || {}).g;

test('every exercise lands in a group the app shows', () => {
  for (const e of [...ALL, ...APP]) if (!e.mins) assert.ok(GROUPS.includes(e.g) || e.g === 'Cardio', `${e.name}: ${e.g}`);
  assert.ok(GROUPS.includes(EX_GEAR));
});

const GEAR_NAME = /\b(ball|medicine|physioball|plates?|sled|tire|atlas|keg|yoke|sandbag|rickshaw|suspended|rope|rings?|chin|chin-up|pull-?ups?|pullups|hanging|muscle up|box jump|hurdle|cone)\b/i;
test('nothing that needs gear is filed as no equipment', () => {
  const bad = [...ALL, ...APP].filter(e => e.g === 'Home, no equipment' && GEAR_NAME.test(e.name) && !/\blying or\b/.test(e.name)).map(e => e.name);
  assert.deepEqual(bad, []);
});

test('everything under Machines really uses a machine', () => {
  const bad = ALL.filter(e => e.g === 'Machines' && !/machine|lever|smith|pad|seat|platform|footplate|roller/i.test(e.name + ' ' + e.steps.join(' '))).map(e => e.name);
  assert.deepEqual(bad, []);
  for (const e of APP.filter(e => e.g === 'Machines')) assert.match(e.name, /press|squat|extension|curl|abduction|calf|deck|row|assisted|delt|thrust|machine/i, e.name);
  assert.notEqual(APP.find(e => e.id === 'backext').g, 'Machines');
});

test('known cases sit where they belong', () => {
  const want = {
    'Chair Squat': 'Barbell', 'Svend Press': EX_GEAR, 'Atlas Stones': EX_GEAR, 'Pullups': EX_GEAR, 'Hanging Leg Raise': EX_GEAR,
    'Medicine Ball Chest Pass': EX_GEAR, 'Suspended Row': EX_GEAR, 'Trap Bar Deadlift': 'Barbell', 'Squat with Bands': 'Barbell',
    'Band Assisted Pull-Up': 'Resistance bands', "Farmer's Walk": 'Dumbbells and kettlebells', 'Leg Press': 'Machines',
    'Smith Machine Squat': 'Machines', 'Donkey Calf Raises': 'Machines', 'Plank': 'Home, no equipment',
    'Mountain Climbers': 'Home, no equipment', 'Bench Dips': 'Home, no equipment', 'Crunches': 'Home, no equipment'
  };
  for (const [n, g] of Object.entries(want)) assert.equal(groupOf(n), g, n);
  for (const id of ['pullup', 'dips', 'invrow']) assert.equal(APP.find(e => e.id === id).g, EX_GEAR, id);
  for (const id of ['pushup', 'plank', 'bwsquat', 'chairdip']) assert.equal(APP.find(e => e.id === id).g, 'Home, no equipment', id);
});

test('an exercise saved before the fix is moved to the right group when it loads', () => {
  const svend = FEDB.ex.find(r => r[1] === 'Svend Press');
  const saved = { v: 1, ex: [{ id: svend[0], name: svend[1], g: 'Home, no equipment', equipment: 'other', m: svend[6], steps: svend[7], more: true }] };
  assert.equal(migrateAdoptedEx(saved).ex[0].g, EX_GEAR);
  assert.equal(migrateAdoptedEx(saved).ex[0].id, svend[0]);
});

test('report: how many open-list exercises changed group', () => {
  const ix = FEDB.fields.indexOf('g'), changed = FEDB.ex.filter(r => { const e = ALL.find(x => x.id === r[0]); return e && e.g !== r[ix]; });
  console.log('open-list exercises moved to a better group:', changed.length);
  assert.ok(changed.length > 100);
});
