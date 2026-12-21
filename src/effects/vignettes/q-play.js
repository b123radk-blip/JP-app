// 遊ぶ: two children play catch with a big ball right of the word.
// 0.0-0.9 rest, girl holds ball; 0.9-1.3 wind-up; 1.3-2.0 throw 1 arcs to boy;
// 2.0-2.6 catch with both hands; 2.6-3.5 throw 2 arcs back; 3.5-6.2 joy, hands up;
// 6.2-6.9 settle; 6.4-7.6 glance down at ball; 6.9-8.0 rest again, loop closes.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { smooth } from '../pieces/util.js';
import { actor } from './model-kit.js';
import { burst } from '../pieces/kit-things.js';
import { KID, pop } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180;
const KEYS = [[0, 0.48, 0.2625, 0.23], [0.9, 0.48, 0.2625, 0.23], [1.2, 0.43, 0.32, 0.18], [1.3, 0.48, 0.3025, 0.22], [1.65, 0.60, 0.50, 0.20], [1.9, 0.70, 0.36, 0.10], [2.0, 0.72, 0.2375, 0.08], [2.6, 0.72, 0.2375, 0.08], [2.7, 0.72, 0.3275, 0.08], [3.05, 0.58, 0.50, 0.16], [3.25, 0.56, 0.42, 0.26], [3.4, 0.52, 0.31, 0.26], [3.5, 0.48, 0.2875, 0.22], [3.65, 0.48, 0.2625, 0.23], [8, 0.48, 0.2625, 0.23]];

function play(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 8;
  const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  const W = (x, y, z) => group.localToWorld(P(x, y, z));
  const girl = actor('gal2', KID * u), boy = actor('guy2', KID * u);
  girl.group.position.copy(P(0.28, 0, 0.12)); girl.group.rotation.y = 62 * D;
  boy.group.position.copy(P(0.98, 0, 0.08)); boy.group.rotation.y = -62 * D;
  group.add(girl.group, boy.group);
  const ballG = new THREE.Group(); ballG.name = 'ball';
  ballG.add(OBJECTS['ball'](u)); ballG.position.copy(P(0.48, 0.2625, 0.22)); group.add(ballG);
  const b = burst(u, { s: 0.05 }); b.name = 'burst'; b.userData.flies = true; group.add(b);
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
    // ball along keys (eased leg by leg)
    let i = 0; while (i < KEYS.length - 2 && v > KEYS[i + 1][0]) i++;
    const a = KEYS[i], c = KEYS[i + 1], f = smooth((v - a[0]) / Math.max(1e-3, c[0] - a[0]));
    ballG.position.copy(P(a[1] + (c[1] - a[1]) * f, a[2] + (c[2] - a[2]) * f, a[3] + (c[3] - a[3]) * f));
    const flies = (v > 1.3 && v < 2.0) || (v > 2.7 && v < 3.5);
    ballG.userData.flies = flies; ballG.traverse((o) => o.userData.flies = flies);
    girl.pose('Idle', t); boy.pose('Idle', t);
    group.updateWorldMatrix(true, false);
    const centre = ballG.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.1425 * u, 0));
    const headOf = (who) => who.group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.35 * u, 0));
    const lookFor = (wins) => { let best = { k: 0, p: null }; for (const [who, s, e] of wins) { const k = inOut(v, s, 0.4, e, 0.4); if (k > best.k) best = { k, p: who === 'ball' ? centre : who === 'boy' ? headOf(boy) : headOf(girl) }; } return best; };
    const lg = lookFor([['ball', 0.1, 1.1], ['boy', 3.8, 6.0], ['ball', 6.4, 7.6]]);
    const lb = lookFor([['ball', 1.3, 2.6], ['girl', 3.8, 6.0], ['ball', 6.4, 7.6]]);
    girl.alive(v, { loop, look: lg.p, lookK: lg.k, seed: 7 });
    boy.alive(v, { loop, look: lb.p, lookK: lb.k, seed: 2 });
    const kHold = Math.min(1, inOut(v, 0, 0.4, 1.15, 0.4) + inOut(v, 3.0, 0.4, 7.6, 0.4));
    if (kHold > 0.001) girl.grip('R', centre, new THREE.Vector3(0.93, -0.1, 0.36).normalize(), 0.1425 * u, kHold);
    const kFoll = inOut(v, 1.5, 0.4, 1.9, 0.4);
    if (kFoll > 0.001) girl.handTo('R', W(0.35, 0.435, 0.185), kFoll);
    const kJoyG = inOut(v, 3.7, 0.4, 6.2, 0.4);
    if (kJoyG > 0.001) girl.handTo('L', W(0.38, 0.46, -0.02), kJoyG);
    const kCatch = inOut(v, 1.7, 0.4, 2.7, 0.4);
    if (kCatch > 0.001) {
      boy.grip('R', centre, new THREE.Vector3(-0.94, 0.15, 0.26).normalize(), 0.16 * u, kCatch);
      boy.grip('L', centre, new THREE.Vector3(-0.97, 0.18, -0.18).normalize(), 0.16 * u, kCatch);
    }
    const kJoyB = inOut(v, 3.7, 0.4, 6.2, 0.4);
    if (kJoyB > 0.001) {
      boy.handTo('R', W(0.98, 0.46, 0.0), kJoyB);
      boy.handTo('L', W(1.08, 0.46, 0.14), kJoyB);
    }
    pop(b, bump(v, 3.6, 0.7), B.maxX + 0.5 * u, floor + 0.55 * u, 0.2 * u);
  } };
}
export const SCENES = { 'q-play': play };
