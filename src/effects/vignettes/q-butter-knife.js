// ナイフ knife (w1089890): a bright breakfast table, a right hand with a large table knife. 10 s loop: 0-1.2 the knife is
// held flat to the viewer, light runs along the blade; 1.2-2.1 over to the butter; 2.1-2.9 it draws along the block and a
// curl rolls up on the blade; 2.9-3.7 to the toast; 3.7-4.7 first stroke, 5.0-5.9 second (the butter stays as a ridged
// layer); 5.9-6.9 the knife lifts and turns its flat to us; 6.9-10 held over the buttered bread, blade gleaming
// (9.2-9.9 the butter fades, so the loop closes on dry bread).
import * as THREE from 'three';
import { acts, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { table, solid, shadow, mat, rbox, glow } from './scene-kit.js';
import { knife, curl, smear, bread, spread, plate, butterDish, jam, TOP } from './q-butter-knife-parts.js';

const LOOP = 10, TILT = 0.6, H = 0.24;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), V = THREE.Vector3;
  // everything on the table lives in a frame that leans toward the viewer; S() = table coordinates -> the scene's (u)
  const top = new THREE.Group(); top.position.copy(L(0.74, H, 0)); top.rotation.x = TILT; group.add(top);
  const S = (x, y, z) => new V(x, H + y * Math.cos(TILT) - z * Math.sin(TILT), y * Math.sin(TILT) + z * Math.cos(TILT));
  const at = (o, x, y, z) => { o.position.set((x - 0.74) * u, y * u, z * u); top.add(o); return o; };
  const board = table(u, { w: 1.24, d: 0.54, h: 0, color: 0xb98550, thick: 0.04, legs: false }); top.add(board);
  group.add(solid(u, mat.wood(u, 0x8a5c34, { along: 'y' }), 'legs', ...[0.2, 1.28].map((x) => rbox(0.05, 0.19, 0.05, 0.012).translate(x, 0.095, -0.06))));
  group.children.at(-1).position.copy(L(0, 0, 0));
  const BX = 0.53, BZ = 0.07, DX = 1.04, DZ = -0.11;
  const BIG = 1.14; at(plate(u), BX, 0, BZ).scale.setScalar(BIG); at(bread(u), BX, 0, BZ).scale.setScalar(BIG);
  const sp = spread(u); at(sp.mesh, BX, TOP * BIG, BZ).scale.setScalar(BIG);
  const dish = butterDish(u); at(dish.group, DX, 0, DZ);
  at(jam(u), 0.25, 0, -0.16);
  const sh = shadow(u, { w: 0.55, d: 0.3 }); at(sh, BX, 0.002, BZ + 0.02);
  const kn = knife(u); group.add(kn.group);
  const cu = curl(u); kn.group.add(cu);
  const sm = smear(u); kn.group.add(sm);
  const h = realHand(u, { side: 'R', size: 0.36, skin: 'light', sleeve: 0x2e5573, cuff: 0xf2f2ee, arm: 0.6 }); group.add(h.group);

  // knife keys: where the point c of the blade (knife's own x) is, yaw (- = tip away), pitch (+ = tip down), roll (0 = flat to us)
  const HOLD = { p: S(BX - 0.01, 0.27, BZ + 0.04), c: -0.32, yaw: -0.1, pitch: -0.05, roll: -0.08 };
  const spreadAt = (x, z, lift = 0) => ({ p: S(x, TOP * BIG + 0.018 + lift, z), c: -0.38, yaw: -0.55, pitch: 0.22, roll: -0.45 });
  const onButter = (x, y) => ({ p: S(x, y, DZ + 0.01), c: -0.43, yaw: -0.15, pitch: 0.28, roll: -0.4 });
  const KEYS = [
    [0, HOLD], [1.2, HOLD], [2.05, onButter(DX + 0.1, 0.135), 0.09], [2.8, onButter(DX - 0.06, 0.115)],
    [3.05, { ...onButter(DX - 0.1, 0.22), roll: -0.4 }], [3.65, spreadAt(BX + 0.14, BZ - 0.055), 0.08], [4.65, spreadAt(BX - 0.15, BZ - 0.055)],
    [5.0, spreadAt(BX + 0.14, BZ + 0.055), 0.09], [5.95, spreadAt(BX - 0.15, BZ + 0.055)], [6.9, HOLD, 0.03], [10, HOLD],
  ];
  const q = new THREE.Quaternion(), e = new THREE.Euler(), o = new V(), D = new V(), P = new V(), Sd = new V(), F = new V(), pos = new V(), grab = new V();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    let i = 0; while (i < KEYS.length - 2 && v >= KEYS[i + 1][0]) i++;
    const [t0, a] = KEYS[i], [t1, b, arc = 0] = KEYS[i + 1], k = EASE.smooth(between(v, t0, t1));
    const yaw = lerp(a.yaw, b.yaw, k), pitch = lerp(a.pitch, b.pitch, k), roll = lerp(a.roll, b.roll, k), c = lerp(a.c, b.c, k);
    pos.copy(a.p).lerp(b.p, k); pos.y += arc * Math.sin(Math.PI * k);
    // the small life of a held thing: a slow turn that keeps the blade catching the light
    const held = v > 6.9 ? v - 6.9 : v + LOOP - 6.9, rest = v < 1.2 ? 1 - between(v, 0.9, 1.2) : between(v, 6.9, 7.3);
    const rl = roll + rest * 0.16 * Math.sin(held * Math.PI * 2 / 4.3 * 2), pc = pitch + rest * 0.035 * Math.sin(held * Math.PI * 2 / 4.3);
    q.setFromEuler(e.set(rl, yaw, pc, 'YZX')); kn.group.quaternion.copy(q);
    kn.group.position.copy(L(pos.x, pos.y, pos.z)).sub(o.set(c * u, 0, 0).applyQuaternion(q));
    // the hand: the handle runs slantwise through the palm, the forearm comes from the lower right
    D.set(-1, 0, 0).applyQuaternion(q);
    P.set(0, -1, -0.35 + 0.15 * rl).addScaledVector(D, -P.dot(D)).normalize(); Sd.crossVectors(P, D);
    F.copy(D).multiplyScalar(Math.cos(0.72)).addScaledVector(Sd, Math.sin(0.72)).normalize();
    h.grip(0.026 * u);
    const g = grab.set(0.095 * u, 0, 0).applyQuaternion(q).add(kn.group.position);
    h.place({ at: g, by: 'grip', fingers: F, palm: P });
    h.place({ at: g, by: 'grip', fingers: F, palm: P, elbow: h.point('wrist').add(o.set(0.42, 0.04, 0.3).multiplyScalar(u)) });
    // the light runs along the blade
    kn.glint.value = v < 6 ? lerp(0.02, -0.62, between(v, 0.15, 1.15)) : v < 8.6 ? lerp(0.02, -0.62, between(v, 6.8, 8.0)) : lerp(0.02, -0.62, between(v, 8.7, 9.9));
    const fade = 1 - between(v, 9.2, 9.9);
    sp.uni.uA.value = lerp(0.2, -0.2, between(v, 3.65, 4.65)); sp.uni.uB.value = lerp(0.2, -0.2, between(v, 5.0, 5.95)); sp.uni.uFade.value = fade;
    sp.mesh.visible = v > 3.65 && fade > 0.01;
    const cg = EASE.out(between(v, 2.1, 2.85)) * (1 - 0.55 * between(v, 3.75, 4.6) - 0.45 * between(v, 5.05, 5.7));
    cu.visible = cg > 0.02; cu.scale.setScalar(Math.max(0.01, cg)); cu.position.set(-0.41 * u, (-0.008 + 0.05 * cg) * u, 0.01 * u);
    const sg = between(v, 4.6, 5.6) * fade; sm.visible = sg > 0.02; sm.scale.set(1, Math.min(1, sg), Math.min(1, sg));
    // the groove the blade leaves in the block
    const gr = between(v, 2.1, 2.8) * fade, len = Math.max(0.001, 0.16 * gr);
    dish.groove.visible = gr > 0.01; dish.groove.scale.x = len; dish.groove.position.set((0.09 - len / 2) * u, 0.1255 * u, 0.01 * u);
    sh.set(0.45, 0);
  } };
}
export const SCENES = { 'q-butter-knife': make };
