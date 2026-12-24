// 急ぐ to hurry (w1228650): a sunny hill garden and a washing line; from the right a wall of rain creeps in with a sharp
// edge. 0-1 s calm; 1.0-1.7 she looks up and sees it; 1.9-4.4 she runs along the line plucking sheet, towel, shirt and sock
// into the basket in her arms; 4.4 the sock drops, 4.5-5.5 back for it; 5.7-8.5 flat out for the door, leaning, the pile up
// to her eyes and the rain at her heel (the key picture); 8.5-8.9 over the threshold, the rain closes behind her; the sock
// left on the line is soaked. 9-10 the rain draws back and everything returns.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { clothes, basket, lump, washLine, porch, doorGlow, hills, garden, rain } from './q-laundry-rain-parts.js';

const LOOP = 10, LINE = 0.6, LZ = -0.14, DOOR = 0.31, WZ = 0.08;
// piecewise path through [time, value] keys, eased between each pair
const path = (v, keys, ease = EASE.smooth) => {
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
  const [a, b] = [keys[i], keys[i + 1]];
  return lerp(a[1], b[1], ease(between(v, a[0], b[0])));
};

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), s = u * 0.84;
  const E = { value: 1.55 };
  const lawn = garden(u, E); lawn.position.copy(L(0, 0, 0)); group.add(lawn);
  const far = hills(u); far.position.copy(L(0, 0, 0)); group.add(far);
  const wall = rain(u, E, false), drops = rain(u, E, true);
  wall.position.copy(L(0, 0, -0.34)); drops.position.copy(L(0, 0, 0.24)); group.add(wall, drops);
  const house = porch(u); house.position.copy(L(DOOR, 0, -0.13)); group.add(house);
  const lamp = glow(u, { color: doorGlow, w: 0.34, h: 0.8, power: 1.2 }); lamp.position.copy(L(DOOR, 0.36, -0.2)); group.add(lamp);
  const line = washLine(u, DOOR + 0.17, 1.45, LINE, LZ); line.position.copy(L(0, 0, 0)); group.add(line);
  // hung: [kind, x, time plucked]; the last is the forgotten one
  const hung = [['sheet', 1.07, 2.2], ['towel', 0.89, 2.75], ['shirt', 0.71, 3.3], ['sock', 0.57, 3.9], ['sock', 1.33, 99]].map(([kind, x, at], i) => {
    const m = clothes(u, kind); group.add(m);
    return { m, x, at, home: L(x, LINE - (i === 4 ? 0 : 0.002), LZ) };
  });
  const forgot = hung[4].m.material, dry = forgot.color.clone();

  const her = toy(s, { age: 'adult', hair: 'ponytail', hairColor: 'chestnut', outfit: 'dress', top: 0xd8574c, bottom: 0xd8574c, shoes: 0x5a3426 }); group.add(her.group);
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.108 * s, 0.158 * s, 0.22 * s, 24, 1, true, -0.95, 1.9), new THREE.MeshStandardMaterial({ color: 0xfdf6e8, emissive: 0xfdf6e8, emissiveIntensity: 0.22, roughness: 0.85, side: THREE.DoubleSide }));
  apron.name = 'apron'; apron.position.y = 0.27 * s; apron.scale.z = 0.95; her.group.add(apron);
  const bk = basket(s); her.group.add(bk);
  const heaps = [[0xffffff, 0.27, 0.12, 0xdde6f2, -0.0, 0.455], [0xf0776a, 0.21, 0.09, 0xfff2e4, 0.03, 0.54], [0x3f8fdc, 0.18, 0.08, 0xffffff, -0.03, 0.607], [0xffd256, 0.11, 0.06, 0x8a3ea8, 0.02, 0.655]].map(([c, w, h, st, x, y], i) => {
    const m = lump(s, c, w, h, st, 'heap' + i); m.userData.at = [x, y]; her.group.add(m); return m;
  });
  const fadeHer = fader(her.group);
  const shade = shadow(u, { w: 0.3, d: 0.16 }); group.add(shade);
  const puffs = many([[new THREE.SphereGeometry(0.028 * u, 10, 8), 0xe8dcc0]], 8, 0.8); puffs.userData.flies = true; group.add(puffs);
  const splash = many([[new THREE.SphereGeometry(0.006 * u, 6, 4), 0xbfd8ff]], 30, 0.9); splash.userData.flies = true; group.add(splash);
  const tufts = many([[new THREE.ConeGeometry(0.008 * u, 0.04 * u, 8), 0x4f9436]], 36, 0.6); group.add(tufts);
  const blooms = many([[new THREE.SphereGeometry(0.011 * u, 8, 6), 0xfff6c8]], 16, 0.8); group.add(blooms);
  for (let i = 0; i < 36; i++) { const p = L(0.22 + 1.28 * rand(i, 1), 0.016, i % 2 ? 0.17 + 0.09 * rand(i, 2) : -0.37 + 0.18 * rand(i, 2)); tufts.set(i, p.x, p.y, p.z, 0.7 + rand(i, 3), (rand(i, 4) - 0.5) * 0.5); }
  for (let i = 0; i < 16; i++) { const p = L(0.55 + 0.95 * rand(i, 5), 0.008, i % 2 ? 0.2 + 0.06 * rand(i, 6) : -0.34 + 0.12 * rand(i, 6)); blooms.set(i, p.x, p.y, p.z, 0.6 + 0.6 * rand(i, 7), 0); }
  tufts.commit(); blooms.commit();

  const tmp = new THREE.Vector3();
  const inHer = (x, y, z) => tmp.set(x * s, y * s, z * s).applyEuler(her.group.rotation).add(her.group.position);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = EASE.smooth(between(v, 9.45, 10));                  // she comes back to the line
    const X = v < 9.3 ? path(v, [[0, 1.17], [1.75, 1.17], [2.2, 1.07], [2.75, 0.89], [3.3, 0.72], [3.9, 0.59], [4.45, 0.52], [4.75, 0.52], [5.3, 0.73], [5.75, 0.73], [8.45, 0.51], [8.95, DOOR]], (k) => lerp(k, EASE.smooth(k), 0.45)) : 1.17;
    const into = v < 9.3 ? EASE.smooth(between(v, 8.55, 9.0)) : 0;
    const Z = lerp(WZ, -0.14, into);
    let yaw = path(v, [[0, -0.25], [1.55, -0.25], [1.9, -1.3], [4.4, -1.3], [4.75, 1.3], [5.45, 1.3], [5.75, -1.3], [8.4, -1.3], [8.85, -2.5]]);
    if (v > 9.3) yaw = -0.25;
    E.value = v < 9 ? path(v, [[0, 1.52], [1.0, 1.47], [1.9, 1.36], [2.75, 1.15], [3.3, 0.95], [3.9, 0.8], [4.6, 0.76], [5.3, 0.9], [5.75, 0.89], [8.45, 0.66], [9.05, 0.485]], (k) => k) : lerp(0.485, 1.52, EASE.smooth(between(v, 9.0, 9.95)));
    const run = v < 9.3 ? Math.max(inOut(v, 1.85, 0.3, 4.35, 0.2), inOut(v, 4.65, 0.2, 5.15, 0.2), inOut(v, 5.55, 0.25, 8.8, 0.2)) : 0;
    const flat = inOut(v, 5.6, 0.45, 8.5, 0.4);                        // flat out
    const snatch = inOut(v, 5.05, 0.27, 5.4, 0.3);
    const phase = v * 2.7;

    her.reset(); her.idle(t, LOOP);
    her.group.position.copy(L(X, 0.035 * run * Math.abs(Math.sin(phase * 2 * Math.PI)), Z)); her.group.rotation.y = yaw;
    her.legs(phase, run);
    her.lean(0.2 * run + 0.24 * flat + 0.75 * snatch, 0); her.hop(-0.1 * s * snatch);
    const seen = inOut(v, 1.0, 0.4, 1.6, 0.3);
    her.look(0.55 * seen + 0.55 * inOut(v, 1.75, 0.35, 8.2, 0.4) * Math.max(-1, Math.min(1, -yaw / 1.3)), 0.3 * seen - 0.1 * flat, 0);
    her.face('angry-effort', 0.3 * inOut(v, 1.5, 0.5, 8.8, 0.3)); if (v < 1.5 || v > 9) her.face('smile', 0.7);
    her.blink(bump(v, 0.6, 0.18) + bump(v, 7.3, 0.16));

    // basket and arms: she has the basket in both arms from the start of the run
        const bz = 0.215, by = 0.33 + 0.015 * run * Math.sin(phase * 4 * Math.PI);
    bk.position.set(0.05 * snatch * s, (by - 0.05 * flat - 0.14 * snatch) * s, (bz + 0.06 * flat + 0.1 * snatch) * s); bk.rotation.x = 0.12 * run + 0.12 * flat;
    let R = [-0.125, by, bz - 0.03 + 0.06 * flat], Lh = [0.125, by - 0.14 * snatch, bz - 0.03 + 0.06 * flat + 0.1 * snatch];
    for (let i = 0; i < 4; i++) {                                       // the right arm reaches back and up to the line
      const k = inOut(v, hung[i].at - 0.3, 0.27, hung[i].at + 0.03, 0.22);
      R = R.map((c, j) => lerp(c, [-0.23, 0.66, 0.0][j], k));
    }
    R = R.map((c, j) => lerp(c, [-0.11, 0.08, 0.24][j], snatch));
    her.arm('R', R.map((c) => c * s), 1); her.arm('L', Lh.map((c) => c * s), 1);
    her.group.updateMatrix();

    heaps.forEach((m, i) => {
      const at = i < 3 ? hung[i].at + 0.18 : 5.45, k = v > 9.3 ? 0 : EASE.back(between(v, at, at + 0.3));
      const [x, y] = m.userData.at; m.visible = k > 0.01; m.scale.setScalar(Math.max(0.01, k));
      m.position.set((x + 0.05 * snatch) * s, (y - 0.14 * snatch - 0.05 * flat + 0.012 * run * Math.sin(phase * 4 * Math.PI - i)) * s, (bz + 0.01 + 0.06 * flat + 0.1 * snatch) * s); m.rotation.set(0.1 * run + 0.2 * flat, 0, (i - 1) * 0.12);
    });
    fadeHer(v < 9.3 ? 1 - between(v, 9.0, 9.3) : back);

    // the washing
    hung.forEach((h, i) => {
      const gone = v > 9.3;                                             // back on the line
      const k = i === 4 || gone ? 0 : EASE.in(between(v, h.at, h.at + 0.3));
      const { m } = h; m.visible = true; m.scale.setScalar(1); m.position.copy(h.home);
      const wind = 0.05 + 0.3 * between(1.62 - E.value, 0.0, 0.6);
      m.rotation.set(0.04 * Math.sin(Math.PI * 2 * (3 * v / LOOP) + i), 0, -wind * (0.25 + 0.2 * Math.sin(Math.PI * 2 * (8 * v / LOOP) + i * 1.7)) * (i === 0 ? 0.5 : 1));
      if (k > 0) { m.position.lerp(inHer(0, 0.58, bz), k); m.scale.setScalar(1 - 0.6 * k); m.visible = k < 1; }
      if (i === 3 && !gone && v >= 4.3 && v < 5.6) {                    // the dropped sock
        const fall = EASE.in(between(v, 4.3, 4.65)), up = EASE.smooth(between(v, 5.18, 5.55));
        const from = inHer(0, 0.56, bz).clone(), floor = L(0.84, 0.04, 0.16);
        m.visible = true; m.scale.setScalar(1.05); m.position.lerpVectors(from, floor, fall); m.position.y += 0.06 * u * Math.sin(Math.PI * fall);
        m.rotation.set(0, 0, 1.5 * fall);
        if (up > 0) { const hand = her.handPos('R').applyEuler(her.group.rotation).add(her.group.position); hand.y += 0.08 * u; m.position.lerp(hand, Math.min(1, up * 2.5)); if (up > 0.4) m.position.lerp(inHer(0, 0.6, bz), (up - 0.4) / 0.6); m.scale.setScalar(1.05 - 0.55 * Math.max(0, up - 0.4)); }
      }
      if (gone && i < 4) m.scale.setScalar(Math.max(0.01, back));
    });
    const soak = EASE.smooth(between(1.37 - E.value, 0, 0.12)) * (1 - between(v, 9.2, 9.8));
    forgot.color.copy(dry).multiplyScalar(1 - 0.45 * soak); forgot.emissiveIntensity = 0.3 * (1 - 0.6 * soak); hung[4].m.scale.y = 1 + 0.16 * soak;

    wall.U.ph.value = drops.U.ph.value = v / LOOP;
    lamp.set(0.55, v / LOOP);
    shade.position.copy(her.group.position); shade.position.y = L(0, 0.006, 0).y; shade.set((1 - into) * (v < 9.3 ? 1 - between(v, 9, 9.3) : back));
    for (let i = 0; i < 8; i++) {                                       // dust kicked up at her heels
      const age = ((v * 2.6 + i / 8) % 1 + 1) % 1, dirx = yaw < 0 ? 1 : -1;
      const p = L(X + dirx * (0.06 + 0.11 * age), 0.02 + 0.07 * age + 0.02 * rand(i, 2), Z + 0.07 * (rand(i, 1) - 0.5));
      const k = run * (1 - into) * (X + 0.14 < E.value ? 1 : 0.3); puffs.set(i, p.x, p.y, p.z, k * (0.4 + 0.9 * age) * (1 - age) * 2, 0);
    }
    puffs.commit();
    for (let i = 0; i < 30; i++) {
      const age = ((v * 3 + rand(i, 8)) % 1 + 1) % 1, x = E.value + 0.008 + (i % 3 ? 0.5 * rand(i, 9) : 0.03 * rand(i, 9));
      const p = L(x + 0.03 * (rand(i, 10) - 0.5) * age, 0.008 + 0.1 * age * (1 - age), -0.3 + 0.5 * rand(i, 11));
      splash.set(i, p.x, p.y, p.z, x < 1.5 ? 1 - age : 0, 0);
    }
    splash.commit();
  } };
}
export const SCENES = { 'q-laundry-rain': make };
