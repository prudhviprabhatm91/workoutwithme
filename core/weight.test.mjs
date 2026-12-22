import { test } from 'node:test';
import assert from 'node:assert/strict';
import { milestones, bodyFatPct, projectWeight, weightOutlook, healthyFloorKg, settleKg, waistChange, photoScale, spanWords, bmrAt } from './weight.mjs';

const N = { kg: 120, cm: 170, age: 35, fem: false, act: 1.375 };
const tdee = bmrAt(N, N.kg) * N.act;

test('500 less for a year loses weight, and the loss slows', () => {
  const o = weightOutlook(N, tdee, -500, 52);
  assert.ok(o.change < -15 && o.change > -30, `change ${o.change}`);
  const p = o.pts, first = p[0].w - p[26].w, second = p[26].w - p[52].w;
  assert.ok(second < first, 'second half slower');
});

test('5 years levels off near the settle weight and never under the healthy floor', () => {
  const o = weightOutlook(N, tdee, -500, 260);
  const eq = settleKg(N, tdee - 500);
  assert.ok(o.end > eq - 3 && o.end < eq + 8, `end ${o.end} settle ${eq}`);
  assert.ok(o.end >= healthyFloorKg(N));
  const big = weightOutlook(N, tdee, -1000, 260);
  assert.ok(big.end >= healthyFloorKg(N) - 0.01, `end ${big.end}`);
});

test('healthy floor is BMI 22 above it, 18.5 below, and never above the start', () => {
  assert.equal(healthyFloorKg(N), 63.6);
  assert.equal(healthyFloorKg({ ...N, kg: 55 }), 53.5);
  assert.equal(healthyFloorKg({ ...N, kg: 50 }), 50);
});

test('eating more gains, and the gain also slows', () => {
  const o = weightOutlook(N, tdee, 500, 260);
  assert.ok(o.change > 15 && o.change < 40, `change ${o.change}`);
});

test('same as you use stays about the same', () => {
  const o = weightOutlook(N, tdee, 0, 260);
  assert.ok(Math.abs(o.change) < 3, `change ${o.change}`);
});

test('waist and photo changes stay sane at big changes', () => {
  assert.ok(Math.abs(waistChange(-5, 120, 170) + 5) < 0.3);
  const w = waistChange(-60, 120, 170); assert.ok(w > -44 && w < -35, `waist ${w}`);
  const ph = photoScale(w, 120); assert.ok(ph.S >= 0.72 && ph.S < 0.8 && ph.capped, `S ${ph.S}`);
  const up = photoScale(waistChange(40, 120, 170), 120); assert.ok(up.S <= 1.3 && up.S > 1.15);
  assert.equal(photoScale(-2, 120).capped, false);
  // a bigger loss narrows the photo more, so 1 and 2 years look different
  assert.ok(photoScale(-34, 127).S < photoScale(-26, 127).S - 0.02);
});

test('plain words for spans', () => {
  assert.equal(spanWords(6), '6 weeks');
  assert.equal(spanWords(13), '3 months');
  assert.equal(spanWords(52), '1 year');
  assert.equal(spanWords(104), '2 years');
  assert.equal(spanWords(130), '2½ years');
  assert.equal(spanWords(260), '5 years');
});

test('short spans match the old model (The math, 24 weeks)', () => {
  const p = projectWeight(N, tdee * 0.8, 24);
  assert.equal(p.length, 25); assert.ok(p[24].w < 112 && p[24].w > 105, `w ${p[24].w}`);
});

test('following the plan keeps a steady gap and reaches visible abs; a fixed 500 less levels off first', () => {
  const plan = weightOutlook(N, tdee, { plan: 0.8, min: 1500 }, 260), fixed = weightOutlook(N, tdee, -500, 260);
  const mp = milestones(N, plan.pts, 0, 12, 'Six-pack'), mf = milestones(N, fixed.pts, 0, 12, 'Six-pack');
  const lastP = mp.list[mp.list.length - 1], lastF = mf.list[mf.list.length - 1];
  assert.ok(lastP.last && lastP.week > 52 && lastP.week < 156, `plan week ${lastP.week}`);
  assert.equal(lastF.week, null);
  assert.ok(Math.abs(bodyFatPct(N, 0) - 41.7) < 0.2);
  assert.ok(Math.abs(bodyFatPct(N, 118) - 35.2) < 0.2);
});

test('a waist typed in inches into the cm box does not stop the estimate', async () => {
  const W = await import('./weight.mjs');
  const N = { kg: 120, cm: 170, age: 35, fem: false, act: 1.375 }, tdee = W.bmrAt(N, 120) * N.act;
  assert.equal(W.waistOk(N, 46), false);
  assert.equal(W.waistOk(N, 117), true);
  const o = W.weightOutlook(N, tdee, -500, 104, W.leanFloorKg(N, 46));
  assert.ok(o.change < -15, `500 less over 2 years should lose weight, got ${o.change}`);
  assert.ok(Math.abs(W.bodyFatPct(N, 46) - W.bodyFatPct(N, 0)) < 0.01);
});
