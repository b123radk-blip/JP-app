// まだ still / not yet (w1527110): the partner of もう. One big hourglass on a dark desk, its pale gold sand still running;
// two small ones behind ran through long ago. A right hand reaches to take the big one away and stops short of it: a good
// third is still on top. Loop 10 s: 0.3-1.5 reach, 1.5-2.2 stopped, 2.2-3.0 back and down, 3.2-4.2 fingers tap one after
// another, 4.4-5.9 reach again, slower, 6.3-7.1 down, 7.1-9.2 held (hand, thread, sand on top), 9.2-10 the sand fades back
// to where it was and the hand leaves.
import * as THREE from 'three';
import { acts, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { realHand } from '../pieces/real-hand.js';
import { HAND_POSES, mixPose } from '../pieces/real-hand-pose.js';
import { hourglass, desk, glow, heap, upper, HALF } from './q-already-sand-parts.js';

const LOOP = 10, BIG = 1.42, SMALL = 0.62, TOPY = 0.075, X = 0.64, CY = TOPY + HALF * BIG + 0.004;
// the hand's places: [palm point, fingers, palm faces, pose, elbow (else in line behind the fingers)]
const AWAY = [[1.66, 0.36, 0.2], [-0.92, 0.12, -0.3], [-0.3, -0.35, 0.9], 'relaxed'];
const REACH = [[1.07, 0.43, 0.09], [-0.88, 0.04, -0.47], [-0.42, -0.72, 0.55], 'take', [0.58, 0.04, 0.22]];
const NEAR = [[1.065, 0.41, 0.09], [-0.88, 0.03, -0.47], [-0.43, -0.73, 0.53], 'take', [0.58, 0.04, 0.22]];
const DOWN = [[1.17, TOPY + 0.072, 0.11], [-0.76, -0.02, 0.65], [-0.04, -0.96, 0.27], 'rest'];
const KEYS = [[0, AWAY], [0.3, AWAY], [1.5, REACH], [2.2, REACH], [2.55, [[1.19, 0.4, 0.12], REACH[1], REACH[2], 'relaxed']], [3.05, DOWN], [4.35, DOWN],
  [5.9, NEAR], [6.3, NEAR], [7.15, DOWN], [9.2, DOWN], [LOOP, AWAY]];
const TAKE = [0.3, 0.45, 0.25, 0.42, 0.55, 0.3, 0.52, 0.65, 0.35, 0.6, 0.7, 0.35, 0.25, -0.2, -0.35, 0.15, 0.25];
// the resting hand, its thumb held level so it does not dip into the desk
const LIE = HAND_POSES.rest.slice(); LIE[13] = -0.3; LIE[14] = 0.45; LIE[16] = -0.2; LIE[15] = 0; LIE[16] = 0;
const POSE = { take: TAKE, rest: LIE, relaxed: HAND_POSES.relaxed };

const elbowOf = (K) => K[4] ?? [-0.62 * K[1][0], -0.62 * K[1][1] + 0.1, -0.62 * K[1][2]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const table = desk(); table.scale.setScalar(u); table.position.copy(L(0.8, TOPY, 0)); group.add(table);
  const wood = table.children[0].material; wood.color.set(0x46291c); wood.emissive.set(0x140b08);

  const glass = (name, x, s, z, sand, shine) => {
    const g = hourglass(name); g.group.scale.setScalar(u * s); g.group.position.copy(L(x, TOPY + HALF * s + 0.004, z));
    g.mat.color.set(sand); g.mat.emissive.set(shine); g.grains.visible = false; group.add(g.group); return g;
  };
  const big = glass('big', X, BIG, 0, 0xf2d890, 0xa8843a); big.mat.emissiveIntensity = 0.75;
  big.stream.material = new THREE.MeshBasicMaterial({ color: 0xffeab0, transparent: true });
  // the two that ran through long ago: still and dim
  for (const [name, x, z] of [['old-a', 0.29, -0.2], ['old-b', 1.2, -0.21]]) {
    const g = glass(name, x, SMALL, z, 0x857448, 0x2a2210); g.mat.emissiveIntensity = 0.4;
    g.writeSand(g.low, heap(1).pts); g.high.visible = false; g.stream.visible = false;
    g.group.children[0].material = g.group.children[0].material.clone(); g.group.children[0].material.color.setScalar(0.62); g.group.children[0].material.emissiveIntensity *= 0.4;
  }
  const grains = many([[new THREE.SphereGeometry(0.0048 * BIG * u, 7, 5), 0xffe6a4]], 14, 0.9); grains.name = 'grains'; grains.userData.flies = true; group.add(grains);

  const hand = realHand(u, { side: 'R', size: 0.36, skin: 'light', sleeve: 0x76907a, cuff: 0xeeeadd, arm: 0.6 }); group.add(hand.group);
  const halo = glow(0.82 * u, 1.12 * u, 0xffcf80, 'halo'); halo.position.copy(L(X, CY + 0.06, -0.19)); halo.renderOrder = 0; group.add(halo);
  const top = glow(0.34 * u, 0.34 * u, 0xffd488, 'warm-top'); top.position.copy(L(X, CY + 0.13, 0.15)); top.renderOrder = 4; group.add(top);
  const pool = glow(0.8 * u, 0.4 * u, 0xffd090, 'pool'); pool.rotation.x = -Math.PI / 2; pool.position.copy(L(X, TOPY + 0.004, 0.03)); group.add(pool);

  const at = new THREE.Vector3(), f = new THREE.Vector3(), p = new THREE.Vector3(), elbow = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), pose = [];
  const mix = (out, m, n, k) => out.set(...m).lerp(b.set(...n), k);
  const big_y = (y) => CY + y * BIG;

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the hand
    let i = 0; while (i < KEYS.length - 2 && v >= KEYS[i + 1][0]) i++;
    const [t0, K0] = KEYS[i], [t1, K1] = KEYS[i + 1], k = EASE.smooth(between(v, t0, t1));
    mix(a, K0[0], K1[0], k); a.y += (K0 !== K1 && K1 === DOWN ? 0.035 : 0) * Math.sin(Math.PI * k);
    at.copy(L(a.x, a.y, a.z)); mix(f, K0[1], K1[1], k).normalize(); mix(p, K0[2], K1[2], k).normalize();
    mixPose(POSE[K0[3]], POSE[K1[3]], k, pose);
    // little, ring, middle, index: each lifts and comes down
    for (let n = 0; n < 4; n++) {
      const lift = bump(v, 3.2 + n * 0.23, 0.36), j = 9 - n * 3;
      pose[j] -= 0.62 * lift; pose[j + 1] -= 0.28 * lift; pose[j + 2] -= 0.12 * lift;
    }
    mix(elbow, elbowOf(K0), elbowOf(K1), k).multiplyScalar(u).add(at);
    hand.pose(pose); hand.place({ at, by: 'palm', fingers: f, palm: p, elbow });

    // the sand: 60 % on top at the start, 35 % at the end; the fade puts it back
    const fresh = v >= 9.6, run = fresh ? 0.4 : 0.4 + 0.25 * between(v, 0, 9.6);
    const seen = fresh ? between(v, 9.6, 10) : 1 - between(v, 9.2, 9.6);
    const h = heap(run); big.writeSand(big.low, h.pts); big.writeSand(big.high, upper(1 - run, 1));
    big.mat.opacity = seen;
    const w = 0.0058; big.stream.position.set(0, 0.006, 0); big.stream.scale.set(w, 0.006 - h.apex, w);
    for (let n = 0; n < 14; n++) {
      const q = (v * 1.9 + n / 14) % 1;
      if (n < 8) grains.set(n, at.copy(L(X, 0, 0)).x + (rand(n, 1) - 0.5) * 0.01 * q * u, L(X, big_y(lerp(0, h.apex, q * q)), 0).y, L(X, 0, (rand(n, 2) - 0.5) * 0.008).z, 0.75);
      else { const d = (rand(n, 3) - 0.5) * 0.06, o = L(X + d * q * BIG, big_y(h.apex + 0.01 * Math.sin(Math.PI * q) - Math.abs(d) * q * 0.5), (rand(n, 4) - 0.3) * 0.04 * q * BIG); grains.set(n, o.x, o.y, o.z, 0.8 * Math.sin(Math.PI * q)); }
    }
    grains.commit();
    halo.material.uniforms.k.value = 0.3; pool.material.uniforms.k.value = 0.42; top.material.uniforms.k.value = 0.2 * seen;
  } };
}
export const SCENES = { 'q-still-sand': make };
