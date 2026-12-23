// The realistic hand's holds: the pads meet at the asked gap, a grip closes, poses stay in range.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { skeleton, HAND_POSES } from '../src/effects/pieces/real-hand-pose.js';
import { stickPose, stickLine, PEN, penLine } from '../src/effects/pieces/real-hand-sticks.js';
import { limitPose, limitWrist } from '../src/effects/pieces/real-hand-limits.js';

const b = readFileSync('assets/models/hands/hand.glb'), n = b.readUInt32LE(12), sk = skeleton(Object.fromEntries(JSON.parse(b.subarray(20, 20 + n)).meshes[0].extras.joints));
test('realistic hand: pinch gaps, grips and the thumb across the fist', () => {
  for (const p of Object.values(HAND_POSES)) assert.equal(p.length, 17);
  for (const gap of [0, 0.03, 0.12, 0.25]) { sk.set(sk.pinch(gap)); assert.ok(Math.abs(sk.at('thumb').distanceTo(sk.at('index')) - gap) < 0.01, `gap ${gap}`); }
  const thin = sk.grip(0.04), thick = sk.grip(0.2); assert.ok(thin[3] + thin[4] > thick[3] + thick[4] + 0.5, 'a thin bar needs a tighter hand');
  sk.set(sk.named('fist')); assert.ok(sk.at('thumb').z > 0.3, 'the thumb lies outside the fingers');
});
test('realistic hand: no joint bends further than a real one', () => {
  const all = { ...HAND_POSES, fist: sk.named('fist'), point: sk.named('point') };
  for (const g of [0, 0.03, 0.12, 0.25]) all[`pinch ${g}`] = sk.pinch(g); for (const r of [0.02, 0.07, 0.15, 0.2]) all[`grip ${r}`] = sk.grip(r);
  for (const [k, p] of Object.entries(all)) limitPose(p.slice()).forEach((x, i) => assert.ok(Math.abs(x - p[i]) < 1e-6, `${k}: joint ${i}`));
  assert.ok(limitPose(Array(17).fill(3))[1] < 1.9, 'an impossible bend is held back');
  for (const s of [1, -1]) {
    const ask = (x, y, z) => { const d = new Vector3(x * s, y, z).normalize(); return { d, ...limitWrist(d, s) }; };
    assert.ok(ask(0, -1, 0).over < 1e-6); assert.ok(ask(0, -1, 1).over < 1, '45 degrees toward the palm is fine');
    const side = ask(1, -1, 0); assert.ok(Math.abs(side.thumb - 45) < 0.1 && side.over > 2); assert.ok(Math.abs(limitWrist(side.d, s).over - 1) < 1e-6, 'held at the limit');
    assert.ok(ask(-1, -1, 0).over < side.over, 'more room toward the little finger');
  }
});
test('realistic hand: chopsticks held the correct way', () => {
  for (const gap of [0, 0.06, 0.12, 0.2]) {
    const p = stickPose(gap); limitPose(p.slice()).forEach((x, i) => assert.ok(Math.abs(x - p[i]) < 1e-3, `joint ${i} at gap ${gap}`)); sk.set(p);
    const far = (n, i) => { const { from, to } = stickLine(i, gap, new Vector3(), new Vector3()), d = to.clone().sub(from).normalize(), w = sk.at(n).sub(from); return w.addScaledVector(d, -w.dot(d)).length(); };
    assert.ok(far('thumb', 1) < 0.045 && far('index', 1) < 0.045, `thumb and index on the upper stick at ${gap}: ${far('thumb', 1).toFixed(3)} ${far('index', 1).toFixed(3)}`);
    assert.ok(Math.abs(stickLine(0, gap, new Vector3(), new Vector3()).to.distanceTo(stickLine(1, gap, new Vector3(), new Vector3()).to) - gap) < 1e-3);
  }
});
test('realistic hand: a pen in the writing grip', () => {
  limitPose(PEN.pose.slice()).forEach((x, i) => assert.ok(Math.abs(x - PEN.pose[i]) < 1e-3, `joint ${i}`)); sk.set(PEN.pose);
  const { from, to } = penLine(new Vector3(), new Vector3()), d = to.clone().sub(from).normalize(), up = new Vector3(...PEN.up);
  for (const n of ['thumb', 'index']) { const w = sk.at(n).sub(from); assert.ok(Math.abs(w.addScaledVector(d, -w.dot(d)).length() - PEN.r) < 0.02, `${n} on the pen`); }
  assert.ok(Math.abs(sk.jointAt('pinky-finger-tip').dot(up) - 0.035 - to.dot(up)) < 0.03 || to.dot(up) < sk.jointAt('pinky-finger-tip').dot(up), 'the nib reaches the paper');
});
