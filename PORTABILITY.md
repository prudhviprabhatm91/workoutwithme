# Ready for a phone app later

Plan: finish the web app first, then build the same app in React Native (with Expo).
Every change from now on should make that move easier, never harder. Refactor area by area as you touch it.
Never break the live app or anyone's saved data while doing it.

## 1. Core logic is plain JavaScript with no browser in it
- Lives in `core/*.mjs`. No `document`, `window`, `localStorage`, `fetch`, canvas, DOM events or timers.
- Pure functions: data in, data out. Same input, same answer.
- Every core file has a `core/<name>.test.mjs` run with `node --test core/*.test.mjs`.
- Belongs here: nutrition and calorie maths, calories burned, food database and its lookups, the ingredient and quantity parser, rep and set scoring, targets and safe floors, guardrail checks (text cleaning, limits, red flags), data models and migrations.
- The web app stays one file: `node tools/inline-core.mjs` copies each core file into `index.html` between `// <core:name>` and `// </core:name>`. Edit the file in `core/`, never the copy in `index.html`, then run the inliner and the tests.
- React Native imports the same `core/*.mjs` files directly.

## 2. Phone and browser features go through small adapters
UI code calls only these, never the browser API directly. Each adapter has the same functions on web and in React Native.

| Adapter | Web now | React Native later |
|---|---|---|
| storage | localStorage, IndexedDB | AsyncStorage, SQLite (expo-sqlite) |
| camera | getUserMedia, file input | expo-camera, expo-image-picker |
| pose model | MediaPipe tasks-vision | MediaPipe or TFLite via a native module |
| food model | transformers.js CLIP | ONNX Runtime React Native, same model |
| face finder | MediaPipe face detector | ML Kit face detection |
| speech | Web Speech API, speechSynthesis | expo-speech, a speech-to-text module |
| files and photos | canvas, Blob | expo-file-system, expo-image-manipulator |
| notifications | Notification API | expo-notifications |

Async everywhere (a web call that is sync today still returns a Promise), so the native version can drop in.

## 3. Data
- Every stored record has a `v` (schema version). Loading runs `migrate(record)` to the newest version. Never change a stored shape without a migration and a test.
- Dates are ISO strings (`2026-12-21`, or full ISO time with zone). Never `toDateString()` in new code.
- Store SI units only: kg, cm, mL, kcal, seconds. Convert to lb, ft-in or cups only when showing.
- Refer to things by id, never by position in a list.
- Keep shapes plain JSON so they line up with the shared-library plan (Supabase or similar) later.

## 4. UI is thin
- State lives in plain objects. A render function turns state into screen. React components later replace the render functions, not the logic.
- No logic in HTML attributes (`onclick="…"`). Wire events in code.
- No calculation inside render code: call a core function.

## 5. Strings and assets live in data files
- User-facing text goes into string tables by key, ready for the Telugu and Hindi switch in the backlog.
- Food lists, exercise lists, tips and images are data, not code.

## 6. Safety rules move with the code
The photo checks (food only, no people), the guardrails and the privacy rules are part of `core/` and the adapters, so the phone app gets them too.

## Done so far
- `core/burn.mjs`: calories burned from sets, reps and weight, with tests (Dec 2026).
- `core/activity.mjs`: walks, runs, sports and other activities (Compendium METs, checks, versioned records, migration), with tests.
- `core/manual.mjs`: gym sets typed in without the camera, with tests; timed cardio (treadmill, bike, rower and the like) is one session in minutes.
- `core/balance.mjs`: the daily calorie balance (normal day plus the extra from logged workouts, against what you ate, with an even band of 100 kcal and a next-day tip), with tests.
- `core/search.mjs`: one typo-tolerant search (plurals, Indian spellings, aliases, small typos, "did you mean") used by every search box, with tests.
- `core/portion.mjs`: logging food by pieces, servings or grams (6 almonds = 0.6 serving), with tests.
- `core/supplement.mjs`: what each no-calorie supplement does for lean muscle and fat loss, and the days-in-a-row streak, with tests.
- `core/weight.mjs`: the Future me weight model (up to 5 years, slows as you get lighter, stops at a healthy weight), waist and photo change, body-fat milestones to a visible six-pack, with tests.
- `core/meal.mjs`: cooked dishes the typed-meal reader knows as one item (a plate of chicken biryani keeps its rice), with tests. `core/manual.mjs` also gives one calorie figure for typed-in sets, used by both the preview and the save.
- `core/progress.mjs`: the Progress page verdict in plain words (on track, too fast, not moving, for each kind of goal) and the last-7-days habit rows, with tests.
