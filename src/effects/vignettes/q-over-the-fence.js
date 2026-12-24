// 近所 neighbourhood (w1242350): three houses side by side, three gardens, low fences, evening sun. 10 s loop:
// 0-0.9 the old man holds far too many cucumbers; 0.9-1.6 lays them over the fence into the woman's arms; she bows,
// takes them indoors (2.1-3.3) and brings a jar of pickles and a cake, passes them over the other fence (3.3-3.9) to the
// young father with the baby; he bows, goes in (4.4-5.6), comes out with a fish; the fish travels back over both fences
// (5.6-7.1); the old man bows, goes in (7.6-9.0) and comes out with still more cucumbers. All smile.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, pillow, ball } from './toy-people-kit.js';
import { glow } from './scene-kit.js';
import { houses, gardens, fences, cucumbers, harvest, jarCake, fish, strawHat } from './q-over-the-fence-parts.js';

const LOOP = 10, S = 0.68, TURN = 0.95;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const [home, land, rails] = [houses(u), gardens(u), fences(u)];
  for (const o of [home, land, rails]) { o.position.copy(L(0, 0, 0)); group.add(o); }
  home.scale.y = 1.2; land.rotation.x = 0.1; rails.scale.y = 1.05;
  const basket = harvest(u); basket.position.copy(L(0.25, 0, 0.23)); group.add(basket);
  const sun = glow(u, { color: 0xffa550, w: 1.25, h: 0.9, power: 1.6 }); sun.position.copy(L(0.95, 0.65, -0.45)); group.add(sun);
  const man = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', skin: 'warm', outfit: 'sweater', top: 0x2f5f8a, bottom: 0x4a4038, mustache: 0xf0f0f0 });
  const woman = toy(u, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'sweater', top: 0xc8564a, bottom: 0x3a3a50 });
  const dad = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'tee', top: 0xe0a030, bottom: 0x2e4058, glasses: true });
  const people = [man, woman, dad], HOME = [[0.375, 0.085], [0.77, 0.055], [1.165, 0.085]];
  for (const p of people) { p.group.scale.setScalar(S); group.add(p.group); }
  man.head.add((() => { const h = strawHat(u, man.dims.headR / u); h.position.y = man.dims.headY + man.dims.headR * 0.5; h.rotation.x = -0.12; return h; })());
  const D = woman.dims, mid = lerp(D.hip, D.neck, 0.1), wrap = (r0, r1, h, y, half, c) => [new THREE.CylinderGeometry(r0, r1, h, 20, 1, true, -half, half * 2).translate(0, y, 0), c],
    apron = still(u, [wrap(0.082, 0.097, 0.19, -0.035, 1.25, 0xf4efe2), wrap(0.079, 0.081, 0.1, 0.11, 0.75, 0xf4efe2), wrap(0.084, 0.085, 0.024, 0.055, Math.PI, 0x4a7a9a), [pillow(0.07, 0.05, 0.012, 0.4).translate(0.025, -0.05, 0.092), 0x4a7a9a]], 'apron', { glow: 0.25 });
  apron.position.set(0, mid, 0); apron.scale.z = 0.92; woman.group.add(apron);
  const K = dad.dims, baby = still(u, [[ball(0.064, 0, 0, 0), 0xf2c4a0], [ball(0.066, 0, 0.012, -0.012, 1, 0.95, 1), 0x5a3a24], [ball(0.008, -0.022, 0.002, 0.06), 0x201810], [ball(0.008, 0.022, 0.002, 0.06), 0x201810], [ball(0.011, -0.036, -0.02, 0.05), 0xf09088],
    [pillow(0.13, 0.15, 0.1, 0.75).translate(-0.01, -0.11, -0.01), 0x8ac4d8]], 'baby', { glow: 0.28 });
  baby.position.set(0.125 * u, K.neck + 0.035 * u, -0.055 * u); baby.rotation.z = -0.2; dad.group.add(baby);

  const goods = [cucumbers(u), jarCake(u), fish(u)]; goods.forEach((g) => group.add(g));
  const Y = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3();
  // where somebody holds a thing: in front of the chest, the way they face
  const holdAt = (i, out) => { const p = people[i], yaw = p.group.rotation.y; return out.set(p.group.position.x + Math.sin(yaw) * 0.14 * u, p.group.position.y + 0.275 * u, p.group.position.z + Math.cos(yaw) * 0.14 * u); };
  const move = (thing, from, to, k, lift = 0.075) => { holdAt(from, a); holdAt(to, b); thing.position.lerpVectors(a, b, k); thing.position.y += Math.sin(Math.PI * k) * lift * u; };
  const pass = (v, at, dur = 0.65) => EASE.smooth(between(v, at, at + dur));
  // hands to the two ends of a thing
  const reach = (i, thing, half, k) => {
    if (k <= 0.001) return;
    const p = people[i]; a.copy(thing.position).sub(p.group.position).applyAxisAngle(Y, -p.group.rotation.y).divideScalar(S);
    for (const [side, s] of [['L', 1], ['R', -1]]) p.arm(side, [a.x + s * half * u, a.y - 0.035 * u, a.z], k);
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // yaw: toward the partner over a fence; the woman turns from one side to the other
    const side = inOut(v, 2.75, 0.45, 6.2, 0.4), yaws = [TURN, lerp(-TURN, TURN, side), -TURN];
    const trips = [[7.75, 1.3], [2.1, 1.2], [4.4, 1.2]];
    people.forEach((p, i) => {
      p.reset(); p.idle(t, LOOP);
      const [s, dur] = trips[i], away = inOut(v, s, dur * 0.42, s + dur * 0.55, dur * 0.42), turn = inOut(v, s - 0.05, 0.25, s + dur * 0.5, 0.3);
      p.group.position.copy(L(HOME[i][0] - 0.05 * away * (i === 1 ? 1.4 : 0.5), 0, HOME[i][1] - 0.25 * away));
      p.group.rotation.y = lerp(yaws[i], Math.PI * (i === 0 ? -1 : 1), turn * (i === 1 ? 0.92 : 1));
      p.legs(v * 2.4, bump(v, s, dur));
      p.face('smile', 1);
      const happy = i === 0 ? inOut(v, 7.2, 0.3, 7.8, 0.3) : Math.max(inOut(v, 1.5, 0.3, 2.1, 0.3), inOut(v, 8.6, 0.4, 9.7, 0.3));
      p.face('happy', happy); p.blink(bump(v, 2.9 + i * 2.2, 0.18));
    });
    // the things
    const [cu, jar, fi] = goods;
    cu.visible = v < 2.7 || v >= 8.4;
    move(cu, 0, 1, v < 2.7 ? pass(v, 0.9) : 0);
    jar.visible = v >= 2.7 && v < 5.0;
    move(jar, 1, 2, pass(v, 3.3));
    fi.visible = v >= 5.0 && v < 8.4;
    if (v < 6.45) move(fi, 2, 1, pass(v, 5.6)); else move(fi, 1, 0, pass(v, 6.5));
    fi.rotation.z = 0.05 * Math.sin(v * 9) * (inOut(v, 5.6, 0.2, 7.0, 0.3));
    // who has hands on what
    const manK = 1 - inOut(v, 1.6, 0.35, 6.45, 0.4);
    const kCu = 1 - inOut(v, 2.9, 0.1, 8.0, 0.1);
    reach(0, v < 4 || v >= 8.4 ? cu : fi, v < 4 || v >= 8.4 ? 0.075 : 0.085, manK * (v > 4 && v < 8.4 ? 1 : kCu));
    const wCu = inOut(v, 0.75, 0.45, 2.75, 0.1), wJar = inOut(v, 2.75, 0.1, 3.95, 0.3), wFi = inOut(v, 5.45, 0.4, 7.1, 0.35);
    if (wCu > 0) reach(1, cu, 0.078, wCu); else if (wJar > 0) reach(1, jar, 0.095, wJar); else reach(1, fi, 0.085, wFi);
    if (v < 5.0) reach(2, jar, 0.095, inOut(v, 3.3, 0.4, 5.0, 0.1)); else reach(2, fi, 0.085, inOut(v, 5.0, 0.1, 6.15, 0.3));
    // bows
    woman.lean(0.4 * bump(v, 1.55, 0.6), 0); dad.lean(0.4 * bump(v, 3.9, 0.55), 0); man.lean(0.45 * bump(v, 7.15, 0.65), 0);
    for (const i of [0]) people[i].look(0, -0.22 * (inOut(v, 0.1, 0.3, 0.75, 0.3) + inOut(v, 6.9, 0.3, 7.5, 0.3)), 0);
    sun.set(0.42, 0);
  } };
}
export const SCENES = { 'q-over-the-fence': make };
