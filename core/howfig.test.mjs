// Guards the how-to drawings: a drawing shows only for the exact move it depicts.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { figFits } from './howfig.mjs';
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const IDS = new Set([...HTML.matchAll(/EX\(['"]([a-zA-Z0-9_]+)['"], /g)].map(m => m[1]));

test('the drawing shows only for the move it depicts', () => {
  const yes = [['squat', 'Back squat'], ['squat', 'Goblet squat'], ['lunge', 'Reverse lunge'], ['hinge', 'Romanian deadlift'], ['row', 'Bent-over row'], ['bench', 'Bench press'], ['press', 'Overhead press'], ['curl', 'Biceps curl'], ['pushup', 'Push-up'], ['plank', 'Plank (hold)'], ['calf', 'Standing Calf Raises'], ['raise', 'Lateral raise']];
  const no = [['lunge', 'Bulgarian split squat'], ['squat', 'Leg press'], ['squat', 'Pendulum squat'], ['squat', 'Hack squat'], ['squat', 'Pistol squat (hold a door to start)'], ['row', 'Upright row'], ['row', 'Face pull'], ['row', 'Seated cable row'], ['pulldown', 'Pull-up or chin-up'], ['bench', 'Incline bench press'], ['plank', 'Wall sit (hold)'], ['plank', 'Dead bug'], ['crunch', 'Russian twist'], ['raise', 'Front raise'], ['calf', 'Seated calf raise'], ['hinge', 'Back extension (hyperextension bench)'], ['triceps', 'Dips'], ['march', 'Burpee'], ['stand', 'Shrug'], ['stretch', 'Child\'s pose'], ['fly', 'Dumbbell fly'], ['nordic', 'Nordic hamstring curl'], ['curl', 'Wrist curl (barbell)']];
  for (const [p, n] of yes) assert.ok(figFits(p, n), `${n} should show its drawing`);
  for (const [p, n] of no) assert.ok(!figFits(p, n), `${n} must not show the ${p} drawing`);
});

test('every move with its own written cues is in the app', () => {
  const ids = [...HTML.match(/const HOW_OWN_IDS = \{([\s\S]*?)\};/)[1].matchAll(/([a-zA-Z0-9_]+): '/g)].map(m => m[1]);
  assert.ok(ids.length > 60);
  for (const id of ids) assert.ok(IDS.has(id), id);
});
