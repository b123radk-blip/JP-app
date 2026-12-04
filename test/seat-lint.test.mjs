// scripts/lib/seat.mjs (seat goals on made-up moments) and scripts/lib/scene-lint.mjs (code checks on snippets)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judgeSeat, gap, spread } from '../scripts/lib/seat.mjs';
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
