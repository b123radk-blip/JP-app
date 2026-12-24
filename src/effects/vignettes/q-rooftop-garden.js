// 屋上 rooftop (w1182710): high among hazy glass towers, the flat roof of an old brick house, with a vegetable garden on it.
// A woman in a straw hat and boots comes out of the stair door (0.2-1.7 s), waters the tomatoes (2-3.8), puts the can down,
// picks a tomato and bites it (4.2-5.6), leans on the low wall and looks down at the street (6.2-8), takes the can and goes
// back in (8.2-10). A pigeon inspects the cabbages, cars crawl below, someone on another roof waves. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { still, ball, lathe, pillow } from './toy-people-kit.js';
import { mist, shadow } from './scene-kit.js';
import { ry, SLOPE, street, building, city, canyon, hut, tank, garden, pigeon, can } from './q-rooftop-garden-parts.js';
const LOOP = 10, K = 0.56;                                   // K: the woman's size against the word
// her way: [from second, to second, x, z]; between two entries she stands
const WAY = [[0.2, 1.7, 0.79, -0.02], [5.6, 6.4, 0.53, 0.07], [8.1, 8.8, 0.79, -0.02], [9.0, 9.75, 0.64, -0.21]];
const DOOR = [0.64, -0.21];
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

function make(ctx, spec, stage) {
  const u = stage.u, h = u * K, group = new THREE.Group(), { L } = places(stage, group), root = new THREE.Group(); root.name = 'rooftop';
  root.position.copy(L(0, 0, 0)); group.add(root);
  const at = (o, x, z, lift = 0) => { o.position.set(x * u, (ry(z) + lift) * u, z * u); root.add(o); return o; };
  root.add(city(u), canyon(u), building(u), garden(u));
  at(hut(u), 0.64, -0.27); at(tank(u), 1.31, -0.28);
  const haze = mist(u, { color: 0x8fa6c0, w: 1.15, h: 0.5, seed: 2 }); haze.position.set(0.95 * u, 0.55 * u, -0.415 * u); root.add(haze);
  const w = toy(h, { age: 'adult', hair: 'ponytail', hairColor: 'auburn', outfit: 'tee', top: 0xf3e7c4, bottom: 0x2e63a8, shoes: 0x2f8a4a }); root.add(w.group);
  w.group.add(still(h, [[pillow(0.13, 0.12, 0.035, 0.4).translate(0, w.dims.neck / h - 0.13, 0.072), 0x2e63a8], [ball(0.008, -0.045, w.dims.neck / h - 0.08, 0.092), 0xf0c040], [ball(0.008, 0.045, w.dims.neck / h - 0.08, 0.092), 0xf0c040]], 'bib'));
  w.group.add(still(h, [-1, 1].map((s) => [pillow(0.085, 0.1, 0.1, 0.55).translate(s * 0.055, 0.055, 0.008), 0x2f8a4a]), 'boot-tops'));
  const R = w.dims.headR / h;
  const hat = still(h, [[lathe([[R * 1.75, 0], [R * 1.72, 0.01], [R * 1.02, 0.018], [R * 0.95, R * 0.55], [R * 0.6, R * 0.78], [0, R * 0.82]]), 0xe9c46a], [lathe([[R * 1.04, 0.022], [R * 1.0, 0.05]]), 0xc4463a]], 'straw-hat');
  hat.position.y = w.dims.headY + w.dims.headR * 0.55; hat.rotation.x = -0.22; w.head.add(hat);
  const water = can(u); root.add(water);
  const tom = still(u, [[ball(0.02, 0, 0, 0, 1, 0.92, 1, 20), 0xe8321f], [ball(0.008, 0, 0.018, 0, 1.4, 0.4, 1.4), 0x3f8a2e]], 'picked-tomato'); root.add(tom);
  const drops = many([[G.sphere(0.0055 * u), 0xbfe6ff]], 24, 0.8); drops.userData.flies = true; drops.name = 'drops'; root.add(drops);
  const bird = pigeon(u); root.add(bird.g);
  const towel = new THREE.Group(); towel.name = 'tea-towel'; towel.add(still(u, [[pillow(0.1, 0.11, 0.008, 0.2).translate(0, -0.055, 0), 0xf6f2e8], [pillow(0.102, 0.012, 0.01, 0.2).translate(0, -0.025, 0), 0xd0463a], [pillow(0.102, 0.012, 0.01, 0.2).translate(0, -0.085, 0), 0xd0463a]], 'towel', { glow: 0.35 }));
  at(towel, 1.37, 0.14, 0.195);
  root.add(still(u, [[G.cyl(0.002, 0.002, 0.115, 1.37, ry(0.14) + 0.197, 0.14, 0, 0, Math.PI / 2), 0x333338]], 'line'));
  const cars = many([[pillow(0.026 * u, 0.044 * u, 0.02 * u, 0.5), 0xffffff]], 7, 0.5); cars.name = 'cars'; cars.userData.flies = true; root.add(cars);
  const COL = [0xf2c230, 0xd8362c, 0xf4f4f0, 0x2f78c8, 0xf4f4f0, 0x3a9a58, 0xf2c230].map((c) => new THREE.Color(c));
  // a neighbour on the next roof
  const n = toy(u * 0.24, { age: 'adult', hair: 'short', outfit: 'tee', top: 0xe0483a, bottom: 0x2a3440 }); root.add(n.group); n.group.position.set(0.84 * u, 0.825 * u, -0.44 * u);
  const sh = shadow(u, { w: 0.14, d: 0.08 }); sh.rotation.x = SLOPE; sh.name = 'her-shadow'; root.add(sh);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP, T = ph * Math.PI * 2;
    // where she is and which way she faces
    let x = DOOR[0], z = DOOR[1], walk = 0, dist = 0, yaw = 0.25, from = DOOR;
    for (const [a, b, px, pz] of WAY) {
      const p = EASE.smooth(between(v, a, b)), d = Math.hypot(px - from[0], pz - from[1]);
      if (v > a - 0.25) yaw = turn(yaw, Math.atan2(px - from[0], pz - from[1]), between(v, a - 0.25, a + 0.15));
      if (p > 0) { x = lerp(from[0], px, p); z = lerp(from[1], pz, p); dist += d * p; }
      walk = Math.max(walk, inOut(v, a, 0.25, b - 0.25, 0.25)); from = [px, pz];
    }
    yaw = turn(yaw, 1.15, between(v, 1.6, 2.0)); if (v > 6.3) yaw = turn(yaw, -0.85, between(v, 6.3, 6.7));
    if (v > 7.85) yaw = turn(yaw, Math.atan2(0.26, -0.09), between(v, 7.85, 8.25)); if (v > 8.75) yaw = turn(yaw, Math.atan2(-0.15, -0.25), between(v, 8.75, 9.1));
    yaw = turn(yaw, 0.25, between(v, 9.7, 10));
    w.reset(); w.idle(t, LOOP);
    w.group.position.set(x * u, ry(z) * u, z * u); w.group.rotation.y = yaw; w.legs(dist / 0.19, walk);
    sh.position.set(x * u, (ry(z) + 0.004) * u, z * u); sh.set(0.9);
    const pour = inOut(v, 2.0, 0.5, 3.5, 0.4), pick = inOut(v, 4.15, 0.45, 4.6, 0.01), lean = inOut(v, 6.4, 0.6, 7.6, 0.5);
    const lifted = inOut(v, 4.6, 0.55, 5.6, 0.3), stoop = Math.max(bump(v, 3.75, 0.55), bump(v, 8.0, 0.55));
    w.face(v > 5.0 && v < 8 ? 'smile' : 'neutral', 1); w.blink(Math.max(bump(v, 1.2, 0.2), bump(v, 5.3, 0.25), bump(v, 7.2, 0.2)));
    w.lean(0.3 * pour + 0.45 * stoop + 0.42 * lean + 0.12 * pick, 0);
    w.look(-0.15 * lean, -0.35 * pour - 0.4 * stoop - 0.4 * lean - 0.05 * pick - 0.15 * lifted);
    // the watering can: in her right hand, set down at 4.0 and taken up again at 8.3
    const down = v > 4.02 && v < 8.28;
    const hold = [-0.11, 0.3, 0.1], toBed = [-0.07, 0.34, 0.22], floor = [-0.12, 0.2, 0.14];
    const mix = (a, b, k) => a.map((c, i) => lerp(c, b[i], k) * h);
    let arm = mix(hold, toBed, pour); arm = mix(arm.map((c) => c / h), floor, stoop);
    const tomAt = [-0.06, 0.4, 0.24], mouth = [-0.04, (w.dims.neck + w.dims.headY - 0.5 * w.dims.headR) / h, w.dims.headR / h + 0.025];
    if (v > 4.05 && v < 5.95) arm = mix(mix(floor, tomAt, EASE.smooth(between(v, 4.05, 4.55))).map((c) => c / h), mouth, lifted);
    const armK = v > 4.05 && v < 8 ? inOut(v, 4.05, 0.3, 5.7, 0.3) : 1;
    w.arm('R', arm, armK);
    w.arm('L', [0.13 * h, 0.35 * h, 0.15 * h], lean);
    w.group.updateMatrix();
    const inRoot = (p) => p.applyMatrix4(w.group.matrix);
    const held = inRoot(w.handPos('R').add(new THREE.Vector3(0, -0.05 * h, 0.04 * h))), grounded = between(v, 3.8, 4.02) * (1 - between(v, 8.28, 8.6)), stand = new THREE.Vector3(0.86 * u, (ry(0.07) + 0.036) * u, 0.07 * u);
    water.position.copy(down ? stand : held.lerp(stand, grounded)); water.rotation.set(0.75 * pour, down ? 1.3 : turn(yaw, 1.3, grounded), 0, 'YXZ');
    // water from the rose
    const spout = new THREE.Vector3(0, 0.037 * u, 0.095 * u).applyEuler(water.rotation).add(water.position), on = between(v, 2.4, 2.6) * (1 - between(v, 3.4, 3.6));
    for (let i = 0; i < 24; i++) { const p = (v * 2.2 + i / 24) % 1, fx = Math.sin(yaw), fz = Math.cos(yaw), j = (i % 5 - 2) * 0.007;
      drops.set(i, spout.x + (fx * p * 0.07 + fz * j * p) * u, spout.y - p * p * 0.13 * u, spout.z + (fz * p * 0.07 - fx * j * p) * u, on * (1 - p * 0.4)); }
    drops.commit();
    // the tomato: on the plant, in her hand, at her mouth, eaten
    const eaten = between(v, 5.35, 5.75);
    const plant = new THREE.Vector3(0.9 * u, (ry(-0.015) + 0.2) * u, 0.05 * u);
    if (v > 4.4 && v < 5.8) tom.position.copy(plant.lerp(inRoot(w.handPos('R').add(new THREE.Vector3(-0.005 * h, 0.028 * h, 0.035 * h))), between(v, 4.45, 4.65)));
    else tom.position.copy(plant);
    const grown = between(v, 9.2, 9.9);
    tom.scale.setScalar(v < 5.8 ? 1 - eaten * 0.95 : grown); tom.visible = tom.scale.x > 0.02;
    // the pigeon walks to the left past the cabbages and back again
    const go = EASE.smooth(between(v, 0.4, 4.6)), back = EASE.smooth(between(v, 5.4, 9.6)), bx = 1.1 - 0.42 * (go - back), stepping = Math.max(inOut(v, 0.4, 0.3, 4.3, 0.3), inOut(v, 5.4, 0.3, 9.3, 0.3));
    bird.g.position.set(bx * u, (ry(0.255) + 0.03) * u, 0.262 * u); bird.g.rotation.y = turn(Math.PI, 0, inOut(v, 4.8, 0.4, 9.6, 0.4)); bird.g.scale.setScalar(1.15);
    bird.head.position.x = (0.038 + 0.008 * Math.sin(v * 13) * stepping) * u; bird.head.rotation.z = -0.3 * bump(v, 4.6, 0.5);
    towel.scale.setScalar(0.85); towel.rotation.x = 0.18 * Math.sin(T * 3) + 0.08 * Math.sin(T * 7); towel.rotation.z = 0.04 * Math.sin(T * 4);
    for (let i = 0; i < 7; i++) { const up = i % 2 === 0, s0 = (i / 7 + ph) % 1, s = up ? s0 : 1 - (i / 7 + ph) % 1, [cx, cy, cz] = street(s), k = 1 - 0.4 * s;
      cars.set(i, (cx + (up ? 0.036 : -0.036) * k) * u, (cy + 0.014) * u, (cz + 0.012) * u, k * Math.min(1, Math.min(s, 1 - s) * 14), 0); cars.setColorAt?.(i, COL[i]); }
    cars.commit(); haze.set(0.32, ph);
    n.reset(); n.idle(t, LOOP); const wv = inOut(v, 6.6, 0.4, 8.4, 0.4); n.face('smile', 1);
    const q = u * 0.24; n.arm('L', [(0.27 + 0.08 * Math.sin((v - 6.6) * 9)) * q, (n.dims.neck / q + 0.17) * q, 0.08 * q], wv);
  } };
}
export const SCENES = { 'q-rooftop-garden': make };
