// プール swimming pool (w1115150): 彼女は夜のプールで泳いでいます. A lit hotel pool at night, seen from above and one end. A
// woman on the starting block bends, dives, glides under the water and swims calm crawl down the pool, a V of waves behind
// her. Loop 9 s: 0..1.1 stands, 1.1..1.8 bends, 1.8..2.45 flies, 2.45..3.5 glides under water, 3.5..7.7 swims (the long
// beat), 7.7..8.4 goes under and fades, 8.4..9 she stands on the block again.
import * as THREE from 'three';
import { acts, rand, lerp, EASE, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { joined } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { LP, W, basin, water, deck, farWall, coping, ladder, block, loungers, palm, swimmer } from './q-night-pool-parts.js';

const LOOP = 9, TILT = 0.69, YAW = 0.66, END = LP / 2;
const ss = (x) => EASE.smooth(Math.min(1, Math.max(0, x)));
// poses: pitch (0 upright, PI/2 lying face down), height of the hips, how far down the pool, chest bend, arms, elbow, hip, knee
const KEY = [
  // t,   pitch, y,      a,      chest, arm,   elbow, hip,   knee
  [0.0, 0.0, 0.253, -0.04, 0.0, 0.08, -0.12, 0.0, 0.0],
  [1.1, 0.0, 0.253, -0.04, 0.0, 0.08, -0.12, 0.0, 0.0],
  [1.7, 0.95, 0.215, -0.02, 0.85, -1.5, -0.1, -1.5, 1.25],
  [1.95, 1.3, 0.265, 0.05, 0.1, -3.0, 0.0, -0.1, 0.15],
  [2.2, 1.9, 0.23, 0.15, 0.0, -3.1, 0.0, 0.05, 0.05],
  [2.45, 2.3, 0.04, 0.24, 0.0, -3.14, 0.0, 0.0, 0.0],
  [2.75, 1.75, -0.085, 0.32, 0.0, -3.14, 0.0, 0.0, 0.0],
  [3.2, 1.45, -0.07, 0.42, 0.0, -3.14, 0.0, 0.0, 0.0],
  [3.6, 1.52, -0.033, 0.49, 0.0, -3.14, 0.0, 0.0, 0.0],
];
function pose(v) {
  let i = 0; while (i < KEY.length - 2 && v > KEY[i + 1][0]) i++;
  const A = KEY[i], B = KEY[i + 1], k = Math.min(1, Math.max(0, (v - A[0]) / (B[0] - A[0])));
  const soft = v < 1.75 ? ss(k) : k;
  return A.map((x, j) => lerp(x, B[j], soft));
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const U = { uU: { value: u }, uPh: { value: 0 }, uSw: { value: new THREE.Vector2(0, 9) }, uWk: { value: 0 }, uRc: { value: new THREE.Vector2() }, uRing: { value: 0 }, uRk: { value: 0 } };
  const tilt = new THREE.Group(); tilt.name = 'pool-tilt'; tilt.position.copy(L(0.79, 0.5, -0.12)); tilt.rotation.x = TILT; group.add(tilt);
  const pool = new THREE.Group(); pool.name = 'pool'; pool.rotation.y = -YAW; tilt.add(pool);
  pool.add(deck(u, U), basin(u, U), water(u, U), coping(u), farWall(u, U), ladder(u, 0.8), block(u), loungers(u));
  // palms stand upright however the ground leans
  const trees = new THREE.Group(); trees.name = 'palms';
  tilt.updateMatrix(); pool.updateMatrix();
  const onPool = (x, z) => new THREE.Vector3(x * u, 0, z * u).applyMatrix4(pool.matrix).applyMatrix4(tilt.matrix);
  [[-0.17, -END - 0.16, 0.34, -0.07, 1], [0.16, -END - 0.17, 0.44, 0.05, 3.1], [0.4, -END + 0.02, 0.3, 0.07, 5]].forEach(([x, z, h, lean, seed]) => {
    const p = palm(u, h, lean, seed), at = onPool(x, z);
    for (const m of [...p.children]) { m.geometry.translate(at.x, at.y, at.z); m.material = (trees.children[0] ?? m).material; trees.add(m); } });
  group.add(joined(trees));

  const inv = { m: { value: new THREE.Matrix4() }, ph: U.uPh };
  const her = swimmer(u, inv); pool.add(her.group); her.group.rotation.order = 'YXZ'; her.group.scale.setScalar(1.2);
  const drops = many([[new THREE.SphereGeometry(0.009 * u, 8, 6), 0xd8fbff]], 46, 0.9); drops.userData.flies = true; drops.name = 'splash'; pool.add(drops);
  const bubbles = many([[new THREE.SphereGeometry(0.0065 * u, 8, 6), 0xbdf4ff]], 34, 0.9); bubbles.userData.flies = true; bubbles.name = 'bubbles'; pool.add(bubbles);
  const Z = (a) => (END - a) * u;

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    U.uPh.value = ph;
    const back = v >= 8.4;                                    // the fade: she is on the block again
    const w = back ? 0 : v;
    const [, pitch, y0, a0, chest, arm, elbow, hip, knee] = pose(Math.min(w, 3.6));
    let a = a0, y = y0, P = pitch;
    const sw = ss((w - 3.45) / 0.45), sink = ss((w - 7.65) / 0.7);
    if (w > 3.6) { a = 0.49 + (w - 3.6) * 0.105 + sink * 0.02; y = -0.033 - sink * 0.08; P = 1.52 + sink * 0.3; }
    const beat = (w - 3.6) * 1.0, roll = sw * (1 - sink) * Math.sin(beat * Math.PI * 2) * 0.3;
    her.group.position.set(0, y * u, Z(a)); her.group.rotation.set(P, Math.PI, 0); her.group.rotateY(roll);
    her.chest.rotation.x = chest;
    const swim = sw * (1 - sink);
    const stroke = ss((w - 3.6) / 0.5);
    her.arms.forEach((m, i) => {
      // one arm waits ahead while the other pulls; below the water first, then over it
      const c = Math.max(0, beat - i * 0.5) % 1, turn = -Math.PI + c * Math.PI * 2, up = Math.max(0, Math.sin(turn));
      m.sh.rotation.set(w > 3.6 ? turn : arm, 0, m.s * (0.06 + stroke * 0.3 * up));
      m.el.rotation.x = lerp(elbow, -1.5 * up - 0.2 * Math.abs(Math.sin(turn)), stroke);
    });
    const kick = between(w, 2.5, 2.9);
    her.legs.forEach((m, i) => { const k = Math.sin(beat * Math.PI * 4 + i * Math.PI * ss((w - 3.4) / 0.4));
      m.hip.rotation.x = hip + 0.24 * k * kick * (1 - sink * 0.5); m.knee.rotation.x = knee + 0.22 * (1 - k) * kick; });
    her.head.rotation.set(lerp(0, -0.5, swim), swim * 0.9 * bump(Math.max(0, beat) % 1, 0.45, 0.45), 0);
    her.head.rotation.x += bump(v, 0.3, 0.8) * 0.2;
    her.fade(back ? ss((v - 8.45) / 0.45) : 1 - ss((v - 7.95) / 0.4));
    tilt.updateWorldMatrix(true, false); pool.updateWorldMatrix(false, false); inv.m.value.copy(pool.matrixWorld).invert();

    U.uSw.value.set(0, (END - a) - 0.08); U.uWk.value = (w > 2.6 ? 0.35 + 0.65 * sw : 0) * (1 - ss((v - 7.8) / 0.6));
    const e = END - 0.25, r = between(v, 2.35, 3.7);
    U.uRc.value.set(0, e); U.uRing.value = 0.02 + r * 0.26; U.uRk.value = v > 2.35 ? (1 - r) : 0;
    // the splash: a crown of drops going out and falling back
    for (let i = 0; i < 46; i++) {
      const f = between(v, 2.35 + rand(i, 1) * 0.12, 3.05 + rand(i, 2) * 0.2), an = rand(i, 3) * Math.PI * 2, far = 0.03 + rand(i, 4) * 0.13, hi = 0.025 + rand(i, 5) * 0.1;
      drops.set(i, Math.cos(an) * far * f * u, (-0.015 + hi * 4 * f * (1 - f)) * u, (e + Math.sin(an) * far * f) * u, f > 0 && f < 1 ? 0.5 + rand(i, 6) * (1 - f) : 0);
    }
    drops.commit();
    for (let i = 0; i < 34; i++) {   // bubbles rising where she has just been
      const born = 2.5 + i * 0.032, f = between(v, born, born + 0.9), at = pose(Math.min(born, 3.6));
      bubbles.set(i, (rand(i, 7) - 0.5) * 0.08 * u, lerp(at[2], -0.02, f) * u, Z(at[3] - 0.05 - rand(i, 8) * 0.06), f > 0 && f < 1 ? (0.5 + rand(i, 9)) * (1 - f * 0.4) : 0);
    }
    bubbles.commit();
  } };
}
export const SCENES = { 'q-night-pool': make };
