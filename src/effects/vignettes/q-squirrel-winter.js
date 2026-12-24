// 用意 preparation (w1546220): an old oak cut open. A red squirrel gets everything ready before winter: twice up the trunk
// with an acorn, the larder filling in tidy rows (0.3..3.4), mushrooms on a string (3.5), logs in a pile (4.1), the leaf
// quilt pushed into shape and patted (4.7..5.4), a count on its paw, one more nut, the round door shut as the light turns
// blue and snow comes (5.6..7.0). It stands before its full larder and made bed with the last acorn (7.0..9.0, the key
// picture), slips under the quilt, and the year starts again (9.6..10).
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { glow, mist, fader } from './scene-kit.js';
import { oak, door, lantern, squirrel, blanket, snowBank, acornGeos, mushroomGeos, logGeos, leafGeo, FLOOR, LARDER } from './q-squirrel-winter-parts.js';

const LOOP = 10, PI = Math.PI;
// its way: [time, x, y, z, turn (0 faces right, 1 left), climb (body tipped up, rad)]
const WAY = [[0, 0.62, FLOOR, 0.06, 1, 0], [0.3, 0.62, FLOOR, 0.06, 1, 0], [0.65, 0.44, 0.34, 0.09, 1, -1.15], [1.0, 0.52, LARDER, 0.04, 0, 0], [1.35, 0.52, LARDER, 0.04, 0, 0], [1.65, 0.44, 0.36, 0.09, 1, 1.15], [1.95, 0.62, FLOOR, 0.06, 1, 0],
  [2.3, 0.44, 0.34, 0.09, 1, -1.15], [2.6, 0.52, LARDER, 0.04, 0, 0], [2.95, 0.52, LARDER, 0.04, 0, 0], [3.2, 0.44, 0.36, 0.09, 1, 1.15], [3.5, 0.55, FLOOR, 0.05, 1, 0], [4.05, 0.55, FLOOR, 0.05, 1, 0], [4.3, 0.63, FLOOR, 0.07, 1, 0], [4.55, 0.63, FLOOR, 0.07, 1, 0],
  [4.8, 0.7, FLOOR, 0.08, 0, 0], [5.45, 0.7, FLOOR, 0.08, 0, 0], [5.65, 0.64, FLOOR, 0.08, 0.2, 0], [6.1, 0.64, FLOOR, 0.08, 0.2, 0], [6.4, 0.83, 0.19, 0.0, 0, -0.3], [6.55, 0.83, 0.19, 0.0, 0, 0], [6.95, 0.63, FLOOR, 0.1, 0.12, 0],
  [9.0, 0.63, FLOOR, 0.1, 0.12, 0], [9.45, 0.86, FLOOR + 0.035, -0.01, 0, -0.75], [9.75, 0.86, FLOOR + 0.035, -0.01, 0, -0.75], [9.76, 0.62, FLOOR, 0.06, 1, 0], [LOOP, 0.62, FLOOR, 0.06, 1, 0]];
const HOPS = [[0.3, 1.0], [1.35, 1.95], [1.95, 2.6], [2.95, 3.5], [4.05, 4.3], [4.55, 4.8], [6.1, 6.4], [6.55, 6.95], [9.0, 9.45]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const blue = put(mist(u, { color: 0x6d9be8, w: 1.5, h: 1.5 }), 0.75, 0.55, -0.3);
  put(oak(u), 0, 0, 0);
  const D = door(u); for (const o of [D.frame, D.view, D.hinge]) { o.position.add(L(0, 0, 0)); group.add(o); }
  const warm = put(glow(u, { color: 0xffa640, w: 0.75, h: 0.55, power: 1.6 }), 0.72, 0.36, -0.075), warm2 = put(glow(u, { color: 0xffa640, w: 0.6, h: 0.38, power: 1.6 }), 0.72, 0.78, -0.075);
  const lamp = put(lantern(u), 0.735, 0.43, 0.0), halo = put(glow(u, { color: 0xffd070, w: 0.19 }), 0.735, 0.43, 0.035);
  const S = squirrel(u); group.add(S.group); const sqFade = fader(S.group);
  const make1 = (geos, n, name, glowK = 0.45) => { const d = many(geos, n, glowK); d.name = name; d.userData.flies = true; group.add(d); return d; };
  const nuts = make1(acornGeos(u), 18, 'acorns'), held = make1(acornGeos(u), 1, 'last-acorn');
  const shrooms = make1(mushroomGeos(u), 5, 'mushrooms'), logs = make1(logGeos(u), 6, 'logs');
  const COL = [0xd2641e, 0xb53a1c, 0xe0a62c];
  const quilt = COL.map((c, k) => make1([[leafGeo(u, 1.25), c]], 12, 'quilt' + k));
  const falling = [0xd2641e, 0xe0a62c].map((c, k) => make1([[leafGeo(u, 0.8), c]], 9, 'fall' + k));
  const snow = make1([[new THREE.SphereGeometry(0.009 * u, 8, 6), 0xffffff]], 90, 'snow', 0.9);
  const drift = put(snowBank(u), 0, -0.012, 0);
  const Q = put(blanket(u), 0.843, FLOOR + 0.05, 0.015);
  const q = new THREE.Color(), c0 = new THREE.Color(0xe08c48), c1 = new THREE.Color(0x5b86cc);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, P = v / LOOP;
    const clear = 1 - EASE.smooth(between(v, 9.55, 9.95));                     // the stores go, softly, before it starts again
    let i = 0; while (i < WAY.length - 2 && v >= WAY[i + 1][0]) i++;
    const a = WAY[i], b = WAY[i + 1], k = EASE.smooth(between(v, a[0], b[0]));
    let hop = 0; for (const [from, to] of HOPS) if (v > from && v < to) hop = Math.abs(Math.sin((v - from) * PI * 5.5)) * Math.min(1, (v - from) * 8, (to - v) * 8);
    const x = lerp(a[1], b[1], k), y = lerp(a[2], b[2], k) + 0.022 * hop, z = lerp(a[3], b[3], k), turn = lerp(a[4], b[4], k), climb = lerp(a[5], b[5], k);
    S.group.position.copy(L(x, y, z)); S.group.scale.setScalar(1.06);
    S.group.rotation.set(0, lerp(-0.6, -PI + 0.6, turn), -climb + 0.1 * hop, 'YXZ');
    sqFade(v < 9.3 ? 1 : v < 9.75 ? 1 - between(v, 9.4, 9.72) : between(v, 9.77, 9.98));
    // cheeks full on the way up
    const full = Math.max(1 - between(v, 1.0, 1.15) + between(v, 9.76, 9.99), inOut(v, 1.95, 0.15, 2.6, 0.15));
    S.cheek.scale.setScalar(0.45 + 0.65 * Math.min(1, full));
    // arms: put away, hang mushrooms, take logs, push and pat, count, hold the nut
    const give = bump(v, 0.98, 0.45) + bump(v, 2.58, 0.45), hang = inOut(v, 3.45, 0.3, 3.9, 0.3), lift = inOut(v, 4.2, 0.2, 4.45, 0.2);
    const push = inOut(v, 4.75, 0.2, 5.25, 0.25), count = inOut(v, 5.5, 0.28, 5.95, 0.3), has = inOut(v, 6.25, 0.3, 9.0, 0.3), patting = Math.abs(Math.sin((v - 4.8) * PI * 2.6));
    const run = hop * 0.22;
    S.arms[0].rotation.z = run + give * 0.7 + hang * (1.9 + 0.2 * Math.sin(v * 14)) + lift * 0.5 + push * (0.55 - 0.75 * patting) + count * (1.7 + 0.25 * Math.abs(Math.sin(v * 10))) + has * 0.8;
    S.arms[1].rotation.z = -run + give * 0.7 + hang * 1.4 + lift * 0.5 + push * (0.55 - 0.75 * patting) + has * 0.8;
    const nod = bump(v, 5.95, 0.2) + bump(v, 6.15, 0.2);
    S.head.rotation.set(0, -0.2 * has, count * 0.45 + hang * 0.35 - nod * 0.35 - push * 0.3 + 0.04 * Math.sin(P * PI * 8), 'YXZ');
    S.head.rotation.y += -0.35 * inOut(v, 7.2, 0.4, 8.9, 0.3);
    S.tail.rotation.z = 0.1 * Math.sin(P * PI * 14) + hop * 0.22 - push * 0.15 * patting + 0.25 * Math.min(1, Math.abs(climb) / 1.3);
    // the last acorn: waiting by the door, then in its paws
    const paws = new THREE.Vector3(0.13 * u, 0.146 * u, 0).applyEuler(S.group.rotation).add(S.group.position);
    const atDoor = L(0.955, 0.25, -0.05), g2 = EASE.smooth(between(v, 6.4, 6.55)), np = atDoor.lerp(paws, g2);
    held.set(0, np.x, np.y, np.z, 1.75 * EASE.out(between(v, 5.7, 5.9)) * (1 - between(v, 9.1, 9.35)), 0); held.commit();
    // the larder: three tidy rows
    for (let n = 0; n < 18; n++) {
      const row = Math.floor(n / 6), col = n % 6, at = row === 0 ? 1.05 + col * 0.07 : 2.62 + (row - 1) * 0.36 + col * 0.06;
      const s = 1.18 * EASE.back(between(v, at, at + 0.22)) * clear, p = L(0.645 + col * 0.063 - row * 0.008, [LARDER + 0.033, 0.762, 0.858][row], row ? -0.035 : 0.035);
      nuts.set(n, p.x, p.y, p.z, s, 0);
    }
    nuts.commit();
    for (let n = 0; n < 5; n++) { const at = 3.55 + n * 0.1, p = L(0.43 + n * 0.055, 0.466 - Math.sin(PI * (n + 0.5) / 5) * 0.022, 0.012); shrooms.set(n, p.x, p.y, p.z, 1.05 * EASE.back(between(v, at, at + 0.2)) * clear, 0.1 * Math.sin(P * PI * 10 + n) + 0.35 * Math.sin((v - at) * 12) * Math.max(0, 1 - Math.abs(v - at - 0.3) * 3)); }
    shrooms.commit();
    const PILE = [[0.445, 0], [0.508, 0], [0.571, 0], [0.4765, 1], [0.5395, 1], [0.508, 2]];
    for (let n = 0; n < 6; n++) { const at = 3.95 + n * 0.11, f = between(v, at, at + 0.22), [px, row] = PILE[n], p = L(px, FLOOR + 0.031 + row * 0.054 + (1 - EASE.bounce(f)) * 0.12, -0.02); logs.set(n, p.x, p.y, p.z, Math.min(1, f * 4) * clear, 0); }
    logs.commit();
    // the quilt: a heap of leaves, pushed flat and even over the bed; it humps up when somebody is under it
    const made = EASE.smooth(between(v, 4.75, 5.4)) * clear, under = inOut(v, 9.15, 0.3, 9.6, 0.25), pat = push * patting;
    for (let n = 0; n < 36; n++) {
      const col = n % 9, row = Math.floor(n / 9), arch = Math.sin(PI * (col + 0.5) / 9), tx = 0.752 + col * 0.0205 + (row % 2) * 0.01, ty = FLOOR + 0.098 - row * 0.024 + 0.014 * (arch - 1);
      const mx = 0.84 + (rand(n, 1) - 0.5) * 0.17, my = FLOOR + 0.05 + rand(n, 2) * 0.11;
      const p = L(lerp(mx, tx, made), lerp(my, ty - 0.01 * pat + under * 0.05 * arch, made), 0.078 + row * 0.005);
      quilt[(col + row) % 3].set(Math.floor(n / 3), p.x, p.y, p.z, 1, lerp(rand(n, 3) * 6.28, (col % 2 ? 0.32 : -0.32) + (row % 2 ? PI : 0), made));
    }
    Q.scale.set(1, 0.25 + 0.75 * made - 0.1 * pat + 0.75 * under, 1); Q.visible = made > 0.01;
    quilt.forEach((d) => d.commit());
    // outside: the leaves fall, the light turns blue, the door shuts, the first snow lies
    const cold = EASE.smooth(between(v, 3.5, 6.8)) * clear, shut = EASE.smooth(between(v, 6.55, 7.0)) - EASE.smooth(between(v, 9.55, 9.95));
    D.hinge.rotation.y = -2.25 * (1 - shut);
    D.view.material.color.copy(q.copy(c0).lerp(c1, cold));
    blue.set(0.75 * cold, P); warm.set(0.3 + 0.12 * cold + 0.02 * Math.sin(P * PI * 16)); warm2.set(0.22 + 0.1 * cold); halo.set(0.75 + 0.1 * Math.sin(P * PI * 22)); lamp.rotation.z = 0.06 * Math.sin(P * PI * 6);
    for (let n = 0; n < 18; n++) {
      const f = (rand(n, 4) + P * 2) % 1, side = n % 2, lx = side ? 1.17 + rand(n, 5) * 0.22 : 0.14 + rand(n, 5) * 0.16, p = L(lx + 0.03 * Math.sin(f * 14 + n), 1.12 - f * 1.1, -0.1 + rand(n, 6) * 0.2);
      falling[side].set(Math.floor(n / 2), p.x, p.y, p.z, Math.min(1, f * 8, (1 - f) * 8) * (1 - between(v, 5.0, 6.2) + between(v, 9.6, 10)), f * 9 + n);
    }
    falling.forEach((d) => d.commit());
    const snowing = EASE.smooth(between(v, 5.6, 6.8)) * clear;
    for (let n = 0; n < 90; n++) {
      const f = (rand(n, 7) + P * (n % 3 ? 3 : 4)) % 1, sx = n < 60 ? (n % 2 ? 1.1 + rand(n, 8) * 0.36 : 0.13 + rand(n, 8) * 0.25) : 0.14 + rand(n, 8) * 1.3, sz = n < 70 ? -0.15 + rand(n, 9) * 0.32 : -0.2;
      const p = L(sx + 0.025 * Math.sin(f * 11 + n), 1.2 - f * 1.18, sz);
      snow.set(n, p.x, p.y, p.z, snowing * Math.min(1, f * 8, (1 - f) * 10) * (0.7 + rand(n, 10) * 0.7), 0);
    }
    snow.commit();
    const lie = EASE.smooth(between(v, 6.0, 8.2)) * clear; drift.scale.y = 0.05 + 0.95 * lie; drift.visible = lie > 0.02;
  } };
}
export const SCENES = { 'q-squirrel-winter': make };
