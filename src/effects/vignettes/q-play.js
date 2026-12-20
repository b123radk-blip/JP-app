// Two children play catch with a big ball, loop 8 s: 0-0.9 girl holds it; 0.9-1.3 wind-up; 1.3-2.0 throw 1 to boy;
// 2.0-2.6 boy catches with both palms; 2.6-3.5 throw 2 back; 3.5-6.2 she catches and both cheer, hands up; 6.2-6.9 settle; 6.9-8.0 rest.
import * as THREE from 'three';
import { acts, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { burst } from '../pieces/kit-things.js';
import { KID, pop } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';

const sm = (x) => { x = THREE.MathUtils.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const win = (v, a, b) => sm((v - a) / 0.4) * (1 - sm((v - b) / 0.4)); // eases in over 0.4 s, out over 0.4 s after b

function playCatch(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const girl = actor('gal2', KID * u), boy = actor('guy2', KID * u);
  group.add(girl.group, boy.group);
  const ballG = new THREE.Group(); ballG.name = 'ball';
  ballG.add(OBJECTS['ball'](u)); group.add(ballG);
  const b = burst(u, { s: 0.05 }); b.name = 'burst'; b.userData.flies = true; group.add(b);
  const KEYS = [[0, .48, .2625, .22], [.9, .48, .2625, .22], [1.2, .43, .32, .18], [1.3, .48, .3025, .22], [1.65, .60, .50, .20], [1.9, .70, .36, .10], [2.0, .72, .2375, .08], [2.6, .72, .2375, .08], [2.7, .72, .3275, .08], [3.05, .58, .50, .16], [3.25, .56, .42, .26], [3.4, .52, .31, .26], [3.5, .48, .2875, .22], [3.65, .48, .2625, .22], [8, .48, .2625, .22]];
  const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  const W = (x, y, z) => group.localToWorld(P(x, y, z));
  const D = (x, y, z) => group.localToWorld(P(0, 0, 0)).sub(group.localToWorld(P(x, y, z))).multiplyScalar(-1).normalize();
  const loop = 8;
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
    // ball position from the keys, eased between them
    let k0 = KEYS[0], k1 = KEYS[1];
    for (let i = 0; i < KEYS.length - 1; i++) if (v >= KEYS[i][0] && v <= KEYS[i + 1][0]) { k0 = KEYS[i]; k1 = KEYS[i + 1]; break; }
    const f = k1[0] > k0[0] ? sm((v - k0[0]) / (k1[0] - k0[0])) : 0;
    ballG.position.set(B.maxX + THREE.MathUtils.lerp(k0[1], k1[1], f) * u, floor + THREE.MathUtils.lerp(k0[2], k1[2], f) * u, THREE.MathUtils.lerp(k0[3], k1[3], f) * u);
    const flies = (v > 1.3 && v < 2.0) || (v > 2.7 && v < 3.5);
    ballG.userData.flies = flies; ballG.traverse((o) => { o.userData.flies = flies; });
    const ws = group.getWorldScale(new THREE.Vector3()).y;
    const centre = group.localToWorld(ballG.position.clone().add(new THREE.Vector3(0, 0.1425 * u, 0)));
    girl.pose('Idle', t); boy.pose('Idle', t);
    girl.group.position.set(B.maxX + 0.28 * u, floor, 0.12 * u); girl.group.rotation.y = 62 * Math.PI / 180;
    boy.group.position.set(B.maxX + 0.98 * u, floor, 0.08 * u); boy.group.rotation.y = -62 * Math.PI / 180;
    // looks: strongest window wins
    const pick = (ws) => { let best = null, bk = 0; for (const [a, bb, tgt] of ws) { const k = win(v, a, bb); if (k > bk) { bk = k; best = tgt; } } return [best, bk]; };
    const [gLook, gK] = pick([[0.1, 1.1, centre], [3.8, 6.0, boy.at('eyes', new THREE.Vector3())], [6.4, 7.6, centre]]);
    const [bLook, bK] = pick([[1.3, 2.6, centre], [3.8, 6.0, girl.at('eyes', new THREE.Vector3())], [6.4, 7.6, centre]]);
    void gLook; void bLook;
    girl.alive(v, { loop: 8, look: gLook, lookK: gK, seed: 1 }); boy.alive(v, { loop: 8, look: bLook, lookK: bK, seed: 2 });
    // girl's right hand: grip the ball on her holds, follow-through hand in between
    const kHold = Math.max(win(v, -0.4, 1.15), win(v, 3.2, 8.4));
    if (kHold > 0) girl.grip('R', centre, D(0.93, -0.1, 0.36), 0.1425 * u * ws, kHold);
    const kFollow = win(v, 1.15, 1.9) * (1 - kHold);
    if (kFollow > 0) girl.handTo('R', W(0.35, 0.435, 0.185), kFollow);
    const kGL = win(v, 3.7, 6.2); if (kGL > 0) girl.handTo('L', W(0.38, 0.46, -0.02), kGL);
    const kCatch = win(v, 1.7, 2.7);
    if (kCatch > 0) {
      boy.grip('R', centre, D(-0.94, 0.15, 0.26), 0.1425 * u * ws, kCatch);
      boy.grip('L', centre, D(-0.97, 0.18, -0.18), 0.1425 * u * ws, kCatch);
    }
    const kBR = win(v, 3.7, 6.2) * (1 - kCatch); if (kBR > 0) boy.handTo('R', W(0.98, 0.46, 0.00), kBR);
    const kBL = win(v, 3.7, 6.2) * (1 - kCatch); if (kBL > 0) boy.handTo('L', W(1.08, 0.46, 0.14), kBL);
    pop(b, bump(v, 3.6, 0.7), B.maxX + 0.5 * u, floor + 0.55 * u, 0.2 * u);
  } };
}
export const SCENES = { 'q-play': playCatch };
