// 結婚 (plan 211, card w1254790): a suited man and woman face each other holding big gold rings out.
// Loop 8.4 s: 0-1.5 Idle apart; 1.5-3.2 Walk toward each other, rings travel with their hands;
// 3.2-4.0 her ring tilts 60 deg and links through his; 4.0-6.6 payoff, linked pair between them;
// 6.6-7.6 reverse (pitch back, Walk back); 7.6-8.4 Idle at the start pose.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { between, places } from './helpers.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180;
const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const keyAt = (keys, v, idx) => { // keys: [time, x, y, z, pitch?]; interpolate the values at idx (1..)
  if (v <= keys[0][0]) return keys[0][idx];
  for (let i = 1; i < keys.length; i++) if (v <= keys[i][0]) {
    const f = smooth((v - keys[i - 1][0]) / Math.max(1e-3, keys[i][0] - keys[i - 1][0]));
    return keys[i - 1][idx] + (keys[i][idx] - keys[i - 1][idx]) * f;
  }
  return keys[keys.length - 1][idx];
};
const MAN_KEYS = [[0, 0.18, 0, 0], [1.5, 0.18, 0, 0], [3.2, 0.35, 0, 0], [6.6, 0.35, 0, 0], [7.6, 0.18, 0, 0], [8.4, 0.18, 0, 0]];
const WOMAN_KEYS = [[0, 1.3, 0, 0], [1.5, 1.3, 0, 0], [3.2, 1.06, 0, 0], [6.6, 1.06, 0, 0], [7.6, 1.3, 0, 0], [8.4, 1.3, 0, 0]];
const RING_A_KEYS = [[0, 0.46, 0.5, 0.18], [1.5, 0.46, 0.5, 0.18], [3.2, 0.58, 0.5, 0.18], [6.6, 0.58, 0.5, 0.18], [7.6, 0.46, 0.5, 0.18], [8.4, 0.46, 0.5, 0.18]];
const RING_B_KEYS = [[0, 0.98, 0.5, 0.18, 0], [1.5, 0.98, 0.5, 0.18, 0], [2.2, 0.82, 0.5, 0.18, 0], [3.2, 0.82, 0.5, 0.18, 0], [4, 0.83, 0.5, 0.18, 60], [6.6, 0.83, 0.5, 0.18, 60], [7, 0.82, 0.5, 0.18, 0], [7.6, 0.98, 0.5, 0.18, 0], [8.4, 0.98, 0.5, 0.18, 0]];

function marriage(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);
  const man = actor('suitMan', ADULT * u), woman = actor('suitWoman', ADULT * u);
  group.add(man.group, woman.group);
  const ringA = OBJECTS['ring'](u); ringA.name = 'ringA'; ringA.scale.setScalar(30); group.add(ringA);
  // ringB tilts about its own centre: wrap it, mesh dropped 0.165*u (its centre above its bottom origin)
  const ringB = new THREE.Group(); ringB.name = 'ringB';
  const ringBmesh = OBJECTS['ring'](u); ringBmesh.scale.setScalar(30); ringBmesh.position.y = -0.165 * u; ringB.add(ringBmesh); group.add(ringB);
  const loop = 8.4;
  const UP = new THREE.Vector3(0, 1, 0);
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
    const walkK = Math.min(1, inOut(v, 1.3, 0.4, 3.0, 0.4) + inOut(v, 6.4, 0.4, 7.4, 0.3));
    const lookK = between(v, 0.5, 0.9) * (1 - between(v, 7.1, 7.5));
    man.poseBlend('Idle', t, 'Walk', t, walkK); woman.poseBlend('Idle', t, 'Walk', t, walkK);
    man.group.position.copy(L(keyAt(MAN_KEYS, v, 1), 0, 0)); man.group.rotation.y = 0;
    woman.group.position.copy(L(keyAt(WOMAN_KEYS, v, 1), 0, 0)); woman.group.rotation.y = 0;
    man.alive(v, { loop, look: woman.at('eyes'), lookK, seed: 1 });
    woman.alive(v, { loop, look: man.at('eyes'), lookK, seed: 2 });
    group.updateWorldMatrix(true, true);
    // ring centres from the key tables; ringA's origin is its bottom middle (centre 0.165*u above at scale 30), so
    // drop ringA by that; ringB's wrapper already centres it.
    const ax = keyAt(RING_A_KEYS, v, 1), ay = keyAt(RING_A_KEYS, v, 2), az = keyAt(RING_A_KEYS, v, 3);
    const bx = keyAt(RING_B_KEYS, v, 1), by = keyAt(RING_B_KEYS, v, 2), bz = keyAt(RING_B_KEYS, v, 3), pitch = keyAt(RING_B_KEYS, v, 4) || 0;
    ringA.position.copy(L(ax, ay - 0.165, az)); ringA.rotation.set(0, 0, 0);
    ringB.position.copy(L(bx, by, bz)); ringB.rotation.set(pitch * D, 0, 0);
    group.updateWorldMatrix(true, true);
    // grip each ring at its live bottom rim: centre (world) + (0,-1,0) rotated by pitch about x, * 0.135u
    const rim = (cx, cy, cz, p) => W(cx, cy, cz).add(new THREE.Vector3(0, -Math.cos(p * D), -Math.sin(p * D)).multiplyScalar(0.18 * u));
    man.nod(between(v, 4.7, 5.0) * (1 - between(v, 5.2, 5.5)), v);
    man.grip('L', rim(ax, ay, az, 0), UP, 0.03 * u, 1);
    woman.grip('R', rim(bx, by, bz, pitch), UP, 0.03 * u, 1);
  } };
}
export const SCENES = { 'q-marriage': marriage };
