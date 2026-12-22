// The realistic hand's holds: the pads meet at the asked gap, a grip closes, poses stay in range.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { skeleton, HAND_POSES } from '../src/effects/pieces/real-hand-pose.js';

const b = readFileSync('assets/models/hands/hand.glb'), n = b.readUInt32LE(12), sk = skeleton(Object.fromEntries(JSON.parse(b.subarray(20, 20 + n)).meshes[0].extras.joints));
test('realistic hand: pinch gaps, grips and the thumb across the fist', () => {
  for (const p of Object.values(HAND_POSES)) assert.equal(p.length, 17);
  for (const gap of [0, 0.03, 0.12, 0.25]) { sk.set(sk.pinch(gap)); assert.ok(Math.abs(sk.at('thumb').distanceTo(sk.at('index')) - gap) < 0.01, `gap ${gap}`); }
  const thin = sk.grip(0.04), thick = sk.grip(0.2); assert.ok(thin[3] + thin[4] > thick[3] + thick[4] + 0.5, 'a thin bar needs a tighter hand');
  sk.set(sk.named('fist')); assert.ok(sk.at('thumb').z > 0.3, 'the thumb lies outside the fingers');
});
