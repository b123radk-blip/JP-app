// 最も most (w1293700): これが最も小さい人形です. A walnut table under one warm lamp. A hand lifts the top off a painted
// nesting doll, a smaller one comes out and stands beside it, and so on, quicker and quicker (0.3..4.55) until seven stand
// in order of size, the last like a pea. The fingers hesitate (4.55..5.0), then open even that: an eighth, a grain of rice
// (5.0..5.85). The light narrows to it, a magnifying glass swings in and shows its tiny face (5.8..6.5). Held to 8.7;
// then they slip back one into the other (8.8..9.85).
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, beam, shadow, fader } from './scene-kit.js';
import { CUT, doll, desk, lamp, magnifier } from './q-smallest-doll-parts.js';

const LOOP = 10, H = [0.52, 0.385, 0.29, 0.218, 0.162, 0.118, 0.08, 0.047], GAP = 0.022;
const X = H.reduce((a, h, i) => (a.push(i ? a[i - 1] + (H[i - 1] + h) * 0.29 + GAP + (i === 7 ? 0.022 : 0) : 0.34), a), []);
// when each doll k is opened: [start, length]; doll k + 1 comes out of it
const STEPS = [[0.3, 1.05], [1.35, 0.9], [2.25, 0.75], [3.0, 0.6], [3.6, 0.5], [4.1, 0.45], [5.0, 0.9]];
const BACK = (k) => 8.8 + (6 - k) * 0.13;                                                     // doll k + 1 goes home again
const Z = 0.04, DX = 0.8, DY = 0.13, LEAN = 0.2;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const table = new THREE.Group(); table.name = 'tabletop'; table.position.copy(L(DX, DY, 0)); table.rotation.x = LEAN; group.add(table);
  const P = (x, y, z) => new THREE.Vector3((x - DX) * u, y * u, z * u);                        // on the table: y above its top
  table.add(desk(u, 1.3, 0.5));
  const dolls = H.map((h, i) => { const d = doll(u, h, i); table.add(d); return d; });
  const shades = H.slice(0, 5).map((h, i) => { const s = shadow(u, { w: h * 0.75, d: h * 0.5 }); table.add(s); return s; });
  const light = lamp(u, [-0.18, 0, -0.18], [-0.31, 0.62, -0.2], [0.12, 0.93, -0.18], [0.42, 0.05, 0.03]); table.add(light);
  const bulbAt = P(0.92 + 0.02, 0.87, -0.17);
  const cone = beam(u, { len: 0.95, r0: 0.05, r1: 0.3, color: 0xffd48a }); cone.position.copy(bulbAt); table.add(cone);
  const pool = glow(u, { color: 0xffc46a, w: 1, h: 1, power: 1.4 }); pool.rotation.x = -Math.PI / 2; table.add(pool);
  const POST = [1.43, 0, -0.14], R = 0.165;
  const glass = magnifier(u, R, [X[7] - POST[0], 0.43, 0.18]); glass.position.copy(P(...POST)); table.add(glass);
  const BIG = 0.48, big = new THREE.Group(), face = doll(u, BIG, 9); big.add(face); glass.add(big); face.children[0].visible = false;   // the smallest one's face, enlarged
  big.position.set((X[7] - POST[0]) * u, 0.43 * u, 0.168 * u); face.position.y = -0.73 * BIG * u;
  const halo = glow(u, { color: 0xffdc98, w: 0.55, h: 0.55 }); halo.position.copy(P(X[7], 0.43, -0.15)); table.add(halo);
  const spark = glow(u, { color: 0xffe9b8, w: 0.13, h: 0.11 }); spark.position.copy(P(X[7], 0.022, Z - 0.02)); table.add(spark);
  const hand = realHand(u, { side: 'R', size: 0.3, skin: 'warm', sleeve: 0x2f4858, cuff: 0xe9e4d6, arm: 0.55 }); group.add(hand.group);
  const handFade = fader(hand.group);

  // doll k at second v: [x, y] of its foot on the table, and how far its own top is off (0..1)
  const out = (k, v) => {                                                                      // 0 inside doll k - 1, 1 in its place
    if (!k) return 1;
    const [s, d] = STEPS[k - 1], go = between(v, s + 0.44 * d, s + 0.86 * d), back = between(v, BACK(k - 1), BACK(k - 1) + 0.27);
    return EASE.smooth(go) * (1 - EASE.smooth(back));
  };
  const open = (k, v) => {
    if (k >= 7) return 0;
    const [s, d] = STEPS[k], a = inOut(v, s + 0.2 * d, 0.26 * d, s + 0.7 * d, 0.3 * d);
    return Math.max(a, 0.6 * inOut(v, BACK(k) - 0.14, 0.2, BACK(k) + 0.18, 0.2));
  };
  const place = (k, v) => {
    if (!k) return [X[0], 0];
    const f = out(k, v), [px, py] = place(k - 1, v), h = H[k - 1];
    return [lerp(px, X[k], f), lerp(py + 0.02 * h, 0, f) + (h * 0.5 + 0.05) * Math.sin(Math.PI * f)];
  };
  const lift = (k, o) => [-(H[k] * 0.28 + 0.02) * o, (H[k] * (k > 4 ? 0.9 : 0.6) + 0.035) * o];
  // the head of doll k (where the fingers take it), lifted by o
  const head = (k, o) => { const [dx, dy] = lift(k, o); return [X[k] + dx, H[k] * 0.86 + dy]; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    dolls.forEach((d, k) => {
      const [x, y] = place(k, v), o = open(k, v), [lx, ly] = lift(k, o), f = out(k, v);
      d.position.copy(P(x, y, Z));
      d.userData.top.position.set(lx * u, CUT * H[k] * u + ly * u, 0); d.userData.top.rotation.z = 0.5 * o;
      d.visible = !k || f > 0 || open(k - 1, v) > 0.02;
      if (k < 5) shades[k].position.copy(P(x, 0.003, Z)); shades[k]?.set(k ? Math.max(0, f * 2 - 1) : 1);
    });
    // the hand: to the head of doll k, lifts its top, sets it back, on to the next; a pause over the pea
    let k = 0; while (k < 6 && v >= (k === 5 ? 4.55 : STEPS[k + 1][0])) k++;
    const [s, d] = STEPS[k], from = k ? head(k - 1, 0) : [0.66, 0.78];
    const reach = EASE.smooth(between(v, k === 6 ? 4.55 : s - 0.02, k === 6 ? 5.14 : s + 0.2 * d)), o = open(k, v);
    let at = head(k, o).map((c, i) => lerp(from[i], c, reach));
    if (k === 6) { at[1] += 0.06 * bump(v, 4.5, 0.62); at[0] += 0.018 * Math.sin((v - 4.6) * 19) * inOut(v, 4.62, 0.1, 4.85, 0.15); }
    const away = EASE.smooth(between(v, 5.95, 6.5));
    at = [lerp(at[0], 1.25, away), lerp(at[1], 0.85, away)];
    const gap = lerp(H[k] * 0.36, H[k] * 0.4 + 0.012, 1 - reach);
    hand.pose(hand.pinch(Math.min(0.13, gap) * u));
    const local = P(at[0], at[1], Z + Math.min(0.05, H[k] * 0.18)), world = local.applyEuler(table.rotation).add(table.position);
    const to = { at: world, by: 'pinch', fingers: [-0.42, -1, -0.2], palm: [-1, 0.42, 0.05] };
    hand.place(to); hand.place({ ...to, elbow: hand.point('wrist').add(new THREE.Vector3(0.42 * u, 0.38 * u, -0.05 * u)) });
    const hk = between(v, 0, 0.3) * (1 - between(v, 6.15, 6.5)); handFade(hk); hand.group.visible = hk > 0.01;
    // the light closes in on the smallest, and the glass swings in
    const n = inOut(v, 5.8, 0.75, 8.7, 0.6);
    const aim = P(lerp(0.66, X[7], n), 0.02, Z), dir = aim.clone().sub(bulbAt), len = dir.length();
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.normalize());
    cone.scale.set(len / (0.95 * u), lerp(1.3, 0.3, n), lerp(1.3, 0.3, n)); cone.set(lerp(0.5, 0.95, n), v / LOOP);
    pool.position.copy(P(lerp(0.7, X[7], n), 0.006, Z)); pool.scale.set(lerp(1.2, 0.2, n), lerp(0.55, 0.16, n), 1); pool.set(lerp(0.3, 0.9, n));
    const g = inOut(v, 5.9, 0.65, 8.65, 0.45);
    glass.rotation.y = lerp(1.75, 0, EASE.smooth(g)); const gs = between(g, 0, 0.25); glass.scale.setScalar(Math.max(0.001, gs)); glass.visible = gs > 0.01;
    big.visible = g > 0.55; const b = between(g, 0.55, 1) || 0.001; big.scale.set(b, b, 0.3 * b);
    halo.set(0.3 * between(g, 0.6, 1)); spark.set(0.55 * n);
  } };
}
export const SCENES = { 'q-smallest-doll': make };
