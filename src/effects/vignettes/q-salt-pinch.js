// 塩 salt (w1576630): a slate board in hard side light, a thick slice of ripe tomato and a turned wooden bowl heaped with
// coarse sea salt. A man's right hand salts the tomato. 9 s loop: 0-1.5 the hand opens and dips thumb and finger into
// the heap; 1.5-2 it takes a pinch; 2-3.1 lifts it high over the tomato; 3.3-4.6 rubs, crystals rain down, bounce once
// and stay; 5-5.6 a second, smaller sprinkle; 6-6.4 dusts its fingertips; 6.4-7.6 back to the bowl; hold the salted
// tomato; 8.3-8.9 the grains on it fade.
import * as THREE from 'three';
import { acts, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { board, bowl, heap, heapY, HEAP_R, tomato, SLICE, crystals, glints } from './q-salt-pinch-parts.js';

const LOOP = 9, TILT = 0.66, CX = 0.73, CY = 0.235, CZ = -0.02, V = (x, y, z) => new THREE.Vector3(x, y, z);
const TOM = [0.42, 0.0, 0.035], BOWL = [1.03, 0, -0.01];
// board coords (x as the plan's, y up off the slate) -> plan coords
const plan = (x, y, z) => V(x, CY + y * Math.cos(TILT) - z * Math.sin(TILT), CZ + y * Math.sin(TILT) + z * Math.cos(TILT));
const DIP = plan(BOWL[0] - 0.02, 0.275, 0.05), HOME = DIP.clone().add(V(0.1, 0.2, 0.03));
const HIGH = V(0.47, 0.72, 0.08), HIGH2 = V(0.41, 0.7, 0.1);
// the hand's path: [time, pinch point]
const PATH = [[0, HOME], [0.45, HOME], [1.1, DIP.clone().add(V(0.02, 0.11, 0))], [1.5, DIP], [1.95, DIP], [2.35, DIP.clone().add(V(-0.02, 0.27, 0.02))], [3.15, HIGH],
  [4.6, HIGH.clone().add(V(-0.04, 0, 0))], [5.0, HIGH2], [5.7, HIGH2.clone().add(V(0.07, 0.01, 0))], [6.45, HIGH2.clone().add(V(0.08, 0.04, 0))], [7.6, HOME], [LOOP, HOME]];
function path(v, out = V()) {
  let i = 1; while (i < PATH.length - 1 && PATH[i][0] < v) i++;
  const a = PATH[i - 1], b = PATH[i];
  return out.lerpVectors(a[1], b[1], EASE.smooth(between(v, a[0], b[0])));
}
const N = 104, HELD = 16, BOWLFUL = 420, STRAY = 34;
// falling crystals: when let go, where they end up on the slice
const DROPS = Array.from({ length: N }, (_, i) => {
  const at = i < 68 ? 3.3 + 1.25 * (i + rand(i, 1)) / 68 : i < 97 ? 5.02 + 0.55 * (i - 68 + rand(i, 1)) / 29 : 6.02 + 0.3 * (i - 97 + rand(i, 1)) / 7;
  const a = rand(i, 2) * Math.PI * 2, r = Math.sqrt(rand(i, 3)) * SLICE.r * 0.84, size = 0.010 + 0.007 * rand(i, 4);
  const hit = plan(TOM[0] + r * Math.cos(a), SLICE.h + size * 0.35, TOM[2] + r * Math.sin(a));
  const hop = plan(TOM[0] + r * Math.cos(a) + (rand(i, 5) - 0.5) * 0.045, SLICE.h + size * 0.35, TOM[2] + r * Math.sin(a) + (rand(i, 6) - 0.5) * 0.045);
  const from = path(at).add(V((rand(i, 7) - 0.5) * 0.035, -0.012, (rand(i, 8) - 0.5) * 0.03));
  return { at, hit, hop, from, size, fall: 0.4 + 0.08 * rand(i, 9) };
});

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'root'; root.position.copy(L(0, 0, 0)); group.add(root);   // plan coords x u
  const table = new THREE.Group(); table.name = 'table'; table.position.set(CX * u, CY * u, CZ * u); table.rotation.x = TILT; root.add(table);
  const top = new THREE.Group(); top.name = 'top'; top.position.x = -CX * u; table.add(top);
  const at = (o, p) => { o.position.set(p[0] * u, p[1] * u, p[2] * u); top.add(o); return o; };
  at(board(u, 1.26, 0.64), [CX, 0, 0]);
  at(tomato(u), TOM).rotation.y = 0.35;
  at(bowl(u), BOWL).scale.setScalar(1.08); at(heap(u), BOWL).scale.setScalar(1.08);
  // the salt in the bowl and the grains spilled beside it
  const still = crystals(u, BOWLFUL + STRAY, 'salt'); top.add(still);
  const spots = [];
  for (let i = 0; i < BOWLFUL; i++) {
    const r = HEAP_R * Math.sqrt((i + 0.5) / BOWLFUL), a = i * 2.39996, k = 0.013 + 0.01 * rand(i, 12);
    const p = [BOWL[0] + 1.08 * r * Math.cos(a), 1.08 * (heapY(r, a) - 0.003 + 0.006 * rand(i, 13)), BOWL[2] + 1.08 * r * Math.sin(a)]; spots.push(p);
    still.set(i, ...p, k, rand(i, 14) * 3, rand(i, 15) * 3, rand(i, 16) * 3);
  }
  for (let i = 0; i < STRAY; i++) {
    const a = 1.75 + 1.5 * (rand(i, 21) + rand(i, 24) - 0.75), r = 0.215 + 0.17 * rand(i, 22) ** 1.6, k = 0.009 + 0.008 * rand(i, 23);
    still.set(BOWLFUL + i, BOWL[0] + r * Math.cos(a), k / 2, BOWL[2] + r * Math.sin(a), k, 0, rand(i, 24) * 3, 0);
  }
  still.commit();
  const loose = crystals(u, N + HELD, 'falling-salt'); loose.userData.flies = true; root.add(loose);
  const spark = glints(u, 30); root.add(spark);

  const hand = realHand(u, { side: 'R', size: 0.38, skin: 'light', sleeve: 0x45464d, cuff: 0x5d5f68, arm: 0.55 }); root.add(hand.group);
  const open = hand.pinch(0.12 * u), shut = hand.pinch(0.012 * u), wide = hand.pinch(0.03 * u);
  const rub = Array.from(shut); rub[15] += 0.22; rub[16] += 0.12; rub[1] += 0.1;       // the thumb slides along the finger
  const tip = V(), f = V(), palm = V(), elbow = V(), mix = [];
  const DOWN = { f: V(-0.5, -0.85, -0.05), p: V(0.55, -0.45, 0.65), e: V(0.55, 0.36, 0.12) }, OVER = { f: V(-0.8, -0.55, 0), p: V(0.2, -0.55, 0.8), e: V(0.66, 0.16, 0.14) };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const S = (a, b) => EASE.smooth(between(v, a, b));
    path(v, tip); tip.y += 0.007 * Math.sin(v / LOOP * Math.PI * 8) * (1 - S(0.4, 1.1) + S(6.8, 7.8));       // never quite still
    // fingers: easy, open to take, shut on the pinch, rubbing, dusted off, easy again
    const opening = S(0.5, 1.15), closing = S(1.5, 1.9);
    let rubbing = 0; for (const [a, b] of [[3.25, 4.6], [4.98, 5.6], [6.0, 6.4]]) if (v > a && v < b) rubbing = (0.5 - 0.5 * Math.cos((v - a) / (b - a) * Math.PI * 2 * Math.round((b - a) / 0.34))) * Math.min(1, (v - a) * 8, (b - v) * 8);
    if (v < 1.5) hand.pose(wide, open, opening);
    else if (v < 3.2) hand.pose(open, shut, closing);
    else if (v < 6.4) hand.pose(shut, rub, rubbing);
    else hand.pose(shut, wide, S(6.4, 6.9));
    const over = S(2.0, 3.0) - S(6.4, 7.5);
    f.lerpVectors(DOWN.f, OVER.f, over).normalize(); palm.lerpVectors(DOWN.p, OVER.p, over).normalize(); elbow.lerpVectors(DOWN.e, OVER.e, over);
    tip.x += 0.008 * rubbing;
    hand.place({ at: tip.clone().multiplyScalar(u), by: 'pinch', fingers: f, palm, elbow: elbow.add(tip).multiplyScalar(u) });
    // the pinch between the pads: there from the dip, smaller with every sprinkle
    const have = v < 1.8 || v > 6.35 ? 0 : v < 3.3 ? HELD : Math.round(HELD * (1 - 0.6 * S(3.3, 4.6) - 0.3 * S(5.0, 5.6) - 0.1 * S(6.0, 6.35)));
    const P = hand.point('pinch').divideScalar(u);
    for (let i = 0; i < HELD; i++) loose.set(N + i, P.x + (rand(i, 31) - 0.5) * 0.04, P.y - 0.004 - 0.028 * rand(i, 32) ** 1.5, P.z + 0.008 + (rand(i, 33) - 0.5) * 0.03, i < have ? 0.011 + 0.007 * rand(i, 34) : 0, rand(i, 35) * 3, rand(i, 36) * 3, 0.4);
    // the rain of crystals
    const gone = 1 - S(8.3, 8.9);
    DROPS.forEach((d, i) => {
      const s = v - d.at;
      if (s < 0 || gone <= 0) { loose.set(i, 0, 0, 0, 0); return; }
      const k = Math.min(1, s / d.fall), h = Math.min(1, Math.max(0, (s - d.fall) / 0.2)), air = 1 - h;
      const x = s < d.fall ? lerp(d.from.x, d.hit.x, k) : lerp(d.hit.x, d.hop.x, h);
      const y = s < d.fall ? lerp(d.from.y, d.hit.y, k * k) : lerp(d.hit.y, d.hop.y, h) + 0.045 * 4 * h * air;
      const z = s < d.fall ? lerp(d.from.z, d.hit.z, k) : lerp(d.hit.z, d.hop.z, h);
      const spin = Math.min(s, d.fall + 0.2) * 11;
      const flat = h >= 1;
      loose.set(i, x, y, z, d.size * gone, flat ? TILT : spin + i, flat ? rand(i, 41) * 3 : spin * 0.7, flat ? 0 : i);
    });
    loose.commit();
    // glints: on the heap, on the fallen crystals in the air and on the red
    const w = (i, per) => { const q = ((v / per + rand(i, 51)) % 1 + 1) % 1; return Math.max(0, 1 - Math.abs(q - 0.5) * 7); };
    for (let i = 0; i < 12; i++) { const p = spots[(i * 37 + 11) % BOWLFUL], q = plan(...p); spark.set(i, q.x, q.y + 0.01, q.z + 0.02, 0.032 * w(i, 1.5)); }
    for (let i = 0; i < 18; i++) {
      const d = DROPS[(i * 4 + 1) % N], s = v - d.at, k = Math.min(1, Math.max(0, s / d.fall)), q = s < d.fall ? f.lerpVectors(d.from, d.hit, k) : f.copy(d.hop);
      if (s < d.fall) q.y = lerp(d.from.y, d.hit.y, k * k);
      spark.set(12 + i, q.x, q.y + 0.006, q.z + 0.02, s < 0 ? 0 : 0.034 * gone * Math.max(w(i + 20, 0.9), s < d.fall && i % 2 ? 0.7 : 0));
    }
    spark.commit();
  } };
}
export const SCENES = { 'q-salt-pinch': make };
