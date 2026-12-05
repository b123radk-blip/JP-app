// scripts/lib/seat.mjs (seat goals on made-up moments) and scripts/lib/scene-lint.mjs (code checks on snippets)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judgeSeat, gap, spread, moveHint } from '../scripts/lib/seat.mjs';
import { lintScene } from '../scripts/lib/scene-lint.mjs';
import { rand } from '../src/effects/vignettes/timeline.js';

test('gap and spread', () => {
  assert.equal(gap([0, 0, 10, 10], [12, 0, 20, 10]), 2);
  assert.equal(gap([0, 0, 10, 10], [8, 2, 20, 8]), -2);
  const line = Array.from({ length: 20 }, (_, i) => [i * 0.05, 1 - i * 0.04, 0]), all = Array.from({ length: 40 }, (_, i) => [rand(i, 0), rand(i, 1), rand(i, 2)]);
  assert.ok(spread(line).xy > 0.95);
  assert.ok(spread(all).xy < 0.6);
});

test('seat goals: sees, apart, spread, under', () => {
  const m = (dt, eyes) => ({ dt, rows: [{ name: 'lensL', box: [10, 10, 14, 14] }, { name: 'lensR', box: [13, 10, 17, 14] }, { name: 'canopy', box: [0, 0, 1, 1], centre: [0, 1, 0], size: [0.6, 0.2, 0.6] }],
    seen: [{ want: 'grandpa eyes', pct: eyes, by: eyes < 60 ? { lenses: 9 } : {} }], spots: [{ want: 'rain', pts: [[0, 0.5, 0], [1, 0.5, 0], [0.5, 2, 0.2]] }] });
  const r = judgeSeat([
    { goal: 'eyes show', sees: 'grandpa eyes', min: 60 },
    { goal: 'two rings', apart: ['lensL', 'lensR'], min: 0.5 },
    { goal: 'dry', under: 'canopy', pool: 'rain', max: 0 },
  ], [m(1, 90), m(2, 20)]);
  assert.deepEqual(r.map((x) => x[0]), [false, false, false]);
  assert.match(r[0][2], /fails at 1 of 2 moments; t\+2: 20% seen/);
  assert.match(r[1][2], /overlap on the picture by 1/);
  assert.match(r[2][2], /1 of 3 rain under the canopy/);
});

test('code check finds the slips of plans 025, 026, 030 and 032', () => {
  const src = `
const rnd = (i, k) => ((i * 7919 + k * 104729) % 997) / 997;
function keyDoor(ctx, spec, stage) {
  const u = stage.u, B = stage.box, floor = B.minY, R = 0.115 * u, TUBE = 0.014 * u;
  const CC = new THREE.Vector3();
  let last = 0;
  const lid = solidProp([]); lid.name = 'lid';
  return { group, step(t) {
    const A = acts(ctx, t, 8), v = A.v, T = timeline(v, { open: [7.5, 1] });
    who.grip('L', wb, toBow, (R + TUBE) * u, 1);
    if (v > 4) who.pose('Walk', v); else who.pose('Idle', t);
    CC.set(0, 0.62 * u, 0).applyEuler(umbrella.rotation).add(umbrella.position);
    const dx = px - (B.maxX + CC.x * u);
    last = Math.random();
  } };
}
export const SCENES = { 'q-key-door': keyDoor };`;
  const f = lintScene(src, { type: 'q-key-door', goals: [{ point: 'key', near: 'guy right hand' }, { faces: 'lid' }] }), text = f.map((x) => `${x.level} ${x.text}`).join('\n');
  for (const re of [/ERROR Math\.random/, /ERROR step\(\) changes `last`/, /ERROR beat open ends at 8\.5 s/, /WARN who switches clips/, /WARN `R` is already scaled/, /WARN `CC` is a point in the scene already/, /WARN a home-made random number \(rnd\)/, /ERROR the goals name "key"/]) assert.match(text, re);
  assert.doesNotMatch(text, /"lid"/);
});

// review fixes (2026-12-05)
test('under counts a round footprint; small pools need a stronger line to fail; flat sheets fail', () => {
  const corner = [0.28, 0.5, 0.28], mid = [0.1, 0.5, 0];                 // inside the 0.6 x 0.6 box, only `mid` inside its circle
  const m = { dt: 1, rows: [{ name: 'canopy', box: [0, 0, 1, 1], centre: [0, 1, 0], size: [0.6, 0.2, 0.6] }], seen: [], spots: [{ want: 'rain', pts: [corner, mid] }] };
  assert.match(judgeSeat([{ under: 'canopy', pool: 'rain', max: 0 }], [m])[0][2], /1 of 2 rain under/);
  const five = Array.from({ length: 5 }, (_, i) => [i * 0.2, 0.3 + rand(i, 1) * 0.6 + i * 0.05, rand(i, 2)]);
  const s5 = spread(five), mm = (pts) => ({ dt: 1, rows: [], seen: [], spots: [{ want: 'rain', pts }] });
  if (Math.max(s5.xy, s5.xz, s5.yz) < 0.9) assert.equal(judgeSeat([{ spread: 'rain' }], [mm(five)])[0][0], true);
  const sheet = Array.from({ length: 20 }, (_, i) => [rand(i, 0), rand(i, 1), 0.5]);
  assert.match(judgeSeat([{ spread: 'rain' }], [mm(sheet)])[0][2], /all at one z/);
});

test('code check: step(t, dt), beats only inside timeline(), inOut past the loop, names set from expressions', () => {
  const src = `
function lens(ctx, spec, stage) {
  const pos = { at: [5, 4] }, m = new THREE.Mesh(); m.name = spec.left ? 'lensL' : 'lensR';
  let k = 0;
  return { group, step: (t, dt) => {
    const A = acts(ctx, t, 6), v = A.v, T = timeline(v, { on: [1, 0.5] }), s = '{';
    const g = inOut(v, 1, 0.5, 5.5, 1);
    k = t;
  } };
}
export const SCENES = { 'q-lens': lens };`;
  const f = lintScene(src, { type: 'q-lens', goals: [{ point: 'lensL' }, { point: 'lensR' }] }), text = f.map((x) => `${x.level} ${x.text}`).join('\n');
  assert.match(text, /ERROR step\(\) changes `k`/);
  assert.match(text, /ERROR inOut\(v, 1, 0\.5, 5\.5, 1\) is back at 0 only at 6\.5 s/);
  assert.doesNotMatch(text, /beat at ends/);
  assert.doesNotMatch(text, /goals name/);
});

test('seat: the rendered % decides sees; touches gives the gap and which way to move the prop', () => {
  const m = (dt, extra) => ({ dt, rows: [], spots: [], seen: [{ want: 'grandpa eyes', pct: 45, by: { lenses: 14 } }], ...extra });
  const sees = { goal: 'eyes show', sees: 'grandpa eyes', min: 60 };
  // the rays say 45 but the picture says 31 (plan 034: lens off the eye): FAIL on 31; without a picture, the rays count
  let r = judgeSeat([sees], [m(1, { px: [{ want: 'grandpa eyes', pct: 31 }] })]);
  assert.equal(r[0][0], false); assert.match(r[0][2], /31% shows in the picture/);
  r = judgeSeat([{ ...sees, min: 40 }], [m(1)]); assert.equal(r[0][0], true);
  const hold = { goal: 'right hand on the handle', touches: 'handle', by: 'guy2 right hand', within: 0.015, t: [0, 2] };
  const tq = (d, off) => ({ touch: [{ thing: 'handle', by: 'guy2 right hand', d, patch: d < 0.01 ? 12 : 0, of: 475, off }] });
  r = judgeSeat([hold], [m(1, tq(0.004, [0, 0, 0]))]); assert.equal(r[0][0], true);
  r = judgeSeat([hold], [m(1, tq(0.285, [0.27, -0.09, 0.005]))]);
  assert.equal(r[0][0], false); assert.match(r[0][2], /0\.27u right, 0\.09u down/);
  assert.equal(moveHint([0.001, 0, -0.002]), 'nowhere');
  assert.equal(moveHint([0, 0.02, -0.03]), '0.03u away, 0.02u up');
});
