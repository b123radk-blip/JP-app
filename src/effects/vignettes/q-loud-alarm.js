// うるさい noisy (w1481920): a bedside table in grey-blue early morning. 10 s loop: 0-1.2 still; then the hammer blurs
// between the bells, the clock shakes, hops and walks, arcs of trembling air push out and everything near it jumps; 2.4 a
// sleepy hand comes from the right, feels about, pats the book (3.6), the coins (4.5), finds nothing, takes the pillow's
// corner (5.4) and drags it over (to 6.3); 6.3-8.4 louder than ever, the hand holding the pillow down; 8.4-9.4 the clock
// runs down, the hand lets the pillow back and leaves.
import * as THREE from 'three';
import { acts, lerp, EASE, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { table, fader, shadow } from './scene-kit.js';
import { clock, glass, specs, coin, book, lamp, bed, pillowMesh, waves, CORNER, CY } from './q-loud-alarm-parts.js';

const LOOP = 10, TILT = 0.4, H = 0.25, TAU = Math.PI * 2;
const track = (keys, v) => { let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1]; return [a, b, EASE.smooth(between(v, a[0], b[0]))]; };
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), V = THREE.Vector3;
  const top = new THREE.Group(); top.position.copy(L(0.74, H, 0)); top.rotation.x = TILT; group.add(top);
  const S = (x, y, z) => new V(x, H + y * Math.cos(TILT) - z * Math.sin(TILT), y * Math.sin(TILT) + z * Math.cos(TILT));
  const at = (o, x, y, z) => { o.position.set((x - 0.74) * u, y * u, z * u); top.add(o); return o; };
  top.add(table(u, { w: 1.18, d: 0.46, h: 0, color: 0x6e4630, thick: 0.04, legs: false }));
  const feet = table(u, { w: 1.1, d: 0.2, h: 0.19, color: 0x5a3826, thick: 0.02 }); feet.position.copy(L(0.74, 0, -0.04)); group.add(feet);

  const ck = clock(u); at(ck.group, 0.66, 0, -0.03); ck.group.scale.setScalar(1.14);
  const gl = glass(u); at(gl.group, 0.34, 0, 0.11);
  const sp = at(specs(u), 0.52, 0, 0.17);
  const coins = [at(coin(u), 0.7, 0.006, 0.17), at(coin(u), 0.8, 0.006, 0.19)];
  const bk = book(u); at(bk.group, 1.14, 0, 0.09); bk.group.rotation.y = -0.15;
  const lm = lamp(u); at(lm.group, 0.26, 0, -0.17); lm.group.rotation.x = -TILT * 0.6;
  const sh = shadow(u, { w: 0.42, d: 0.2 }); at(sh, 0.66, 0.002, -0.02);
  const bd = bed(u); bd.position.copy(L(1.13, 0.02, -0.34)); group.add(bd);
  const PIL = [1.11, 0.39, -0.29];
  const pil = pillowMesh(u); pil.mesh.position.copy(L(...PIL)); group.add(pil.mesh);
  const wv = waves(u); group.add(wv.mesh);
  const h = realHand(u, { side: 'R', size: 0.31, skin: 'light', sleeve: 0x7a86a8, cuff: 0x9aa6c4, arm: 0.6 }); group.add(h.group);
  const fadeHand = fader(h.group);

  const rest = new V(PIL[0] + CORNER.x, PIL[1] + CORNER.y, PIL[2] + CORNER.z);   // the pillow's corner at home
  const held = S(0.89, 0.06, 0.09);                                             // ... and where it is dragged to
  const corner = new V(), pull = new V();
  const pos = (x, y, z) => new V(x, y, z);
  // [t, where the finger tips / pinch are, pose, how far the fingers point down, grabbing]
  const feel = (x, z, y) => S(x, y, z);
  const HAND = [
    [0, pos(1.45, 0.6, 0.05), 'relaxed', 0.3], [2.3, pos(1.45, 0.6, 0.05), 'relaxed', 0.3], [3.0, feel(1.08, 0.12, 0.2), 'open', 0.45], [3.3, feel(1.0, -0.02, 0.18), 'relaxed', 0.5],
    [3.6, feel(1.12, 0.09, 0.064), 'flat', 0.3], [3.85, feel(1.13, 0.1, 0.17), 'open', 0.5], [4.05, feel(1.11, 0.09, 0.064), 'flat', 0.3],
    [4.3, feel(0.86, 0.15, 0.19), 'open', 0.55], [4.55, feel(0.79, 0.19, 0.02), 'flat', 0.45], [4.9, feel(0.86, 0.13, 0.17), 'relaxed', 0.55],
    [5.45, rest, 'open', 0.6], [5.65, rest, 'pinch', 0.6], [6.4, held, 'pinch', 0.4], [6.75, held, 'flat', 0.3], [8.35, held, 'flat', 0.3], [8.6, held, 'pinch', 0.4], [9.3, rest, 'pinch', 0.55], [9.7, pos(1.3, 0.55, -0.02), 'relaxed', 0.35], [10, pos(1.45, 0.6, 0.05), 'relaxed', 0.3],
  ];
  const CLOCK = [[0, 0.66], [1.6, 0.66], [3.4, 0.6], [5.0, 0.69], [6.4, 0.64], [8.4, 0.72], [9.6, 0.66], [10, 0.66]];
  const fingers = new V(), palm = new V(), tip = new V(), E = new V();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // how hard it rings: on at 1.2, louder from 5.8, running down 8.4-9.3
    const ring = between(v, 1.2, 1.35) * (1 - between(v, 8.4, 9.35)), loud = ring * (1 + 0.45 * between(v, 5.6, 6.4));
    const hop = Math.abs(Math.sin(v * TAU * 1.6)) * ring, shake = Math.sin(v * TAU * 9) * ring;
    const [c0, c1, ck01] = track(CLOCK, v), cx = lerp(c0[1], c1[1], ck01);
    ck.group.position.set((cx - 0.74) * u + 0.006 * shake * u, (0.042 * hop * loud + 0.004 * Math.abs(shake)) * u, -0.03 * u);
    ck.group.rotation.set(-TILT * 0.75, 0, 0.065 * shake + 0.09 * Math.sin(v * TAU * 1.6) * ring);
    const sw = Math.sin(v * TAU * 11) * ring;
    ck.hammer[0].rotation.z = 0.55 * sw; ck.hammer[1].rotation.z = 0.55 * ring; ck.hammer[2].rotation.z = -0.55 * ring;
    ck.hammer[1].visible = ck.hammer[2].visible = ring > 0.05;
    sh.set(0.5 - 0.2 * hop, 0);
    const jump = (hz, k, h0) => Math.pow(Math.abs(Math.sin(v * Math.PI * hz + k)), 1.5) * h0 * loud;
    gl.uni.uAmp.value = loud * 0.8; gl.uni.uT.value = v * TAU * 6;
    gl.group.position.y = jump(5, 1, 0.016) * u;
    gl.drops.forEach((d, i) => { const k = (v * 2.3 + i / 3) % 1; d.visible = ring > 0.3; d.position.set((rand(i, 1) - 0.5) * 0.07 * u, (0.14 + 0.11 * Math.sin(Math.PI * k) * loud * (0.6 + 0.4 * rand(i, 2))) * u, 0.02 * u); });
    sp.position.y = jump(4, 0.7, 0.055) * u; sp.rotation.z = 0.12 * Math.sin(v * TAU * 2) * ring; sp.rotation.y = 0.1 * Math.sin(v * TAU) * ring;
    coins.forEach((c, i) => { const still0 = i === 0 ? 1 - between(v, 4.4, 4.55) * (1 - between(v, 4.75, 4.9)) : 1; c.position.y = (0.006 + jump(3 + i, i * 2, 0.11) * still0) * u; c.rotation.set(0.5 * Math.sin(v * TAU * 3 + i) * ring * still0, 0, 0.4 * Math.sin(v * TAU * 4 + i * 2) * ring * still0); });
    bk.cover.rotation.z = -jump(2.6, 0.4, 0.75) * (v > 3.45 && v < 4.25 ? 0.1 : 1);
    lm.shade.rotation.z = 0.07 * Math.sin(v * TAU * 6) * ring; lm.shade.rotation.x = 0.04 * Math.sin(v * TAU * 5) * ring;
    // the waves start at the clock's middle
    wv.mesh.position.copy(L(cx, S(cx, CY + 0.05, -0.03).y, 0.02)); wv.uni.uT.value = v * TAU * 3;
    for (let i = 0; i < 6; i++) { const k = (v * 1.1 + (i % 3) / 3) % 1; wv.uni.uR.value[i] = 0.22 + 0.3 * k * (0.8 + 0.2 * loud); wv.uni.uA.value[i] = Math.min(1, ring * loud) * Math.min(1, k * 5) * (1 - k) * 1.15; }
    // the pillow's corner and the hand
    const drag = EASE.smooth(between(v, 5.65, 6.4)) * (1 - EASE.smooth(between(v, 8.6, 9.3)));
    corner.copy(rest).lerp(held, drag); corner.y += 0.09 * Math.sin(Math.PI * drag);
    const press = between(v, 6.4, 6.6) * (1 - between(v, 8.4, 8.6));
    pull.copy(corner).sub(rest); pil.uni.uPull.value.copy(pull).multiplyScalar(u);
    const [a, b, k] = track(HAND, v);
    tip.copy(a[1]).lerp(b[1], k); if (v >= 5.65 && v < 9.3) tip.copy(corner);
    tip.x -= press * 0.035; tip.y += press * (0.012 + 0.01 * Math.abs(Math.sin(v * TAU * 1.6)));
    const down = lerp(a[3], b[3], k);
    const P = (n) => (n === 'pinch' ? h.pinch(0.012 * u) : n);
    h.pose(P(a[2]), P(b[2]), k);
    fingers.set(-1, -down, -0.12).normalize(); palm.set(0.05, -1, 0.3);
    const to = { at: L(tip.x, tip.y, tip.z), by: 'pinch', fingers, palm };
    h.place(to); h.place({ ...to, elbow: h.point('wrist').add(E.set(0.5, 0.2, 0.14).multiplyScalar(u)) });
    const seen = between(v, 2.35, 2.8) * (1 - between(v, 9.35, 9.75)); h.group.visible = seen > 0.01; fadeHand(seen);
  } };
}
export const SCENES = { 'q-loud-alarm': make };
