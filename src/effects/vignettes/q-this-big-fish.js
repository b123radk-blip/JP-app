// こんな "this kind of; like this" (w1004880): a fishermen's pub. A fisherman in yellow tells his story: hands a little
// apart (0.3), wider as his two friends lean in (2.2), then up on the bench with his arms as wide as they go (3.4), and a
// fish of light grows between his hands each time (held 4.0 - 6.6). His wife walks in behind him and lays the real fish
// on the table, no longer than a finger (6.8). All look; slowly his hands come together to its true size (8.0 - 9.0).
// She takes the plate away and he climbs down. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { shadow, fader } from './scene-kit.js';
import { stroll } from './q-what-kind-dog-parts.js';
import { pub, table, bench, stool, catchOnPlate, dreamFish, oldSalt } from './q-this-big-fish-parts.js';

const LOOP = 10, FX = 0.72, S = 1.12, BENCH = 0.15;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  group.add(pub(u, L));
  const tab = table(u, 0.84); tab.position.copy(L(0.76, 0.22, 0.12)); tab.rotation.x = 0.17; group.add(tab);
  const bn = bench(u); bn.position.copy(L(FX, BENCH, -0.17)); group.add(bn);
  const man = toy(u, { age: 'adult', hair: 'short', hairColor: 'grey', outfit: 'sweater', top: 0xf2bb18, bottom: 0x2c3a52, shoes: 0x33302c, trim: 0xd99a10, skin: 'warm' });
  man.head.add(oldSalt(u, man.dims.headY / u, man.dims.headR / u));
  const a = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'sweater', top: 0x3f7a5a, bottom: 0x4a3a30, mustache: true });
  const b = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'sweater', top: 0xa63a34, bottom: 0x2c2c38, skin: 'brown' });
  const wife = toy(u, { age: 'adult', hair: 'bun', hairColor: 'chestnut', outfit: 'dress', top: 0x5a7fb0, skin: 'light' });
  man.group.scale.setScalar(S); wife.group.scale.setScalar(0.95); group.add(man.group, a.group, b.group, wife.group);
  for (const [x, z, h] of [[0.23, 0.04, 0.13], [1.36, 0.04, 0.14]]) {
    const s = stool(u, h); s.position.copy(L(x, 0, z)); group.add(s);
    const sh = shadow(u, { w: 0.24, d: 0.18 }); sh.position.copy(L(x, 0.006, z)); sh.set(0.6); group.add(sh);
  }
  const plate = catchOnPlate(u); plate.scale.setScalar(1.4); group.add(plate);
  const fish = dreamFish(u); group.add(fish);
  const fadeWife = fader(wife.group), fadePlate = fader(plate);
  const onTable = L(0.9, 0.232, 0.2), P = new THREE.Vector3(), Q = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, sway = (k) => Math.sin((2 * Math.PI * k * v) / LOOP);
    // ---- the fisherman
    const up = inOut(v, 3.3, 0.55, 9.35, 0.55), arms = inOut(v, 0.3, 0.5, 9.3, 0.6);
    const w2 = EASE.back(between(v, 2.2, 2.75)), w3 = EASE.back(between(v, 3.45, 4.1)), small = EASE.smooth(between(v, 7.4, 8.4));
    const half = lerp(lerp(lerp(0.095, 0.21, w2), 0.35, w3), 0.045, small), hy = lerp(lerp(0.43, 0.455, w3), 0.44, small), hz = lerp(lerp(0.2, 0.08, w3), 0.21, small);
    const proud = inOut(v, 4.0, 0.4, 6.6, 0.4), look = inOut(v, 6.9, 0.35, 9.2, 0.4);
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(FX, up * BENCH + 0.05 * (bump(v, 3.3, 0.55) + bump(v, 9.3, 0.55)), -0.17));
    man.legs(v * 2.4, 0.6 * (bump(v, 3.3, 0.55) + bump(v, 9.3, 0.55)));
    man.lean(0.12 * inOut(v, 2.0, 0.4, 3.2, 0.3) - 0.04 * proud, 0.02 * sway(3) * proud);
    man.look(-0.35 * inOut(v, 0.9, 0.4, 1.9, 0.4) + 0.35 * inOut(v, 2.6, 0.4, 3.2, 0.3) + 0.3 * look - 0.3 * inOut(v, 4.6, 0.4, 5.2, 0.4) + 0.3 * inOut(v, 5.4, 0.4, 6.1, 0.4), 0.1 * proud - 0.42 * look, 0.06 * sway(4) * proud);
    man.face(look > 0.6 ? 'thinking' : 'smile', look > 0.6 ? look : 1); man.blink(bump(v, 1.4, 0.18) + bump(v, 7.6, 0.2));
    man.arm('L', [half * u, hy * u, hz * u], arms); man.arm('R', [-half * u, hy * u, hz * u], arms);
    // ---- the fish of light, held between the hands
    man.group.updateMatrix();
    P.copy(man.handPos('L')).applyMatrix4(man.group.matrix); Q.copy(man.handPos('R')).applyMatrix4(man.group.matrix);
    const reach = Math.abs(P.x - Q.x) / 2 / u;
    fish.position.copy(P).add(Q).multiplyScalar(0.5); fish.position.z += (0.035 + 0.02 * w3) * u; fish.position.y += 0.004 * u * sway(5);
    fish.scale.setScalar(Math.max(0.05, reach / 0.43));
    fish.set(inOut(v, 0.6, 0.45, 9.0, 0.4) * (1 - 0.35 * small), v / LOOP * 3);
    // ---- the friends
    const lean = inOut(v, 1.7, 0.6, 6.9, 0.5), peer = inOut(v, 7.0, 0.4, 9.1, 0.4);
    for (const [who, x, z, h, s] of [[a, 0.23, 0.04, 0.13, 1], [b, 1.36, 0.04, 0.14, -1]]) {
      who.reset(); who.idle(t + (s > 0 ? 0 : 1.3), LOOP);
      who.group.position.copy(L(x, 0, z)); who.group.rotation.y = s * 0.55;
      who.sit(1, h * u); who.lean(0.16 * lean + 0.2 * peer, s * 0.22 * lean);
      const back = inOut(v, 3.9, 0.4, 6.6, 0.6);
      who.look(s * (0.15 - 0.1 * peer) + -s * 0.25 * inOut(v, 7.5, 0.3, 8.8, 0.3), 0.3 * lean + 0.12 * back - 0.62 * peer + 0.45 * inOut(v, 7.5, 0.3, 8.9, 0.3), s * 0.05 * back);
      who.face(peer > 0.5 ? 'thinking' : 'smile', 1); who.blink(bump(v, s > 0 ? 2.6 : 5.0, 0.18) + bump(v, s > 0 ? 7.4 : 8.2, 0.18));
    }
    // ---- the wife: in from the right, the plate down, and away with it
    const come = stroll(v, 5.5, 1.3, 1.5, 1.11), go = stroll(v, 9.0, 0.95, 1.11, 1.5), w = v < 9.0 ? come : go;
    const shown = inOut(v, 5.5, 0.4, 9.65, 0.3);
    const down = inOut(v, 6.65, 0.45, 8.95, 0.3);                 // the plate on the table
    const stoop = inOut(v, 6.55, 0.5, 7.2, 0.4) + inOut(v, 8.7, 0.3, 9.05, 0.25);
    wife.reset(); wife.idle(t, LOOP);
    wife.group.position.copy(L(w.x, 0, lerp(-0.26, -0.02, inOut(v, 6.0, 0.7, 9.0, 0.6))));
    wife.group.rotation.y = w.dir * 0.8 * w.turn - 0.45 * (1 - w.k);
    wife.legs(w.phase, w.k); wife.lean(0.5 * stoop, 0);
    wife.face('smile', 1); wife.look(-0.2, -0.25 * stoop - 0.1 + 0.2 * inOut(v, 7.5, 0.3, 8.5, 0.3), 0.1 * inOut(v, 7.3, 0.3, 8.6, 0.3)); wife.blink(bump(v, 7.9, 0.18));
    wife.group.updateMatrix(); onTable.y = L(0, 0.232, 0).y;
    const local = Q.copy(onTable).applyMatrix4(P0.copy(wife.group.matrix).invert());
    local.x -= 0.09 * u;
    const hold = local.clone().lerp(new THREE.Vector3(-0.13 * u, 0.4 * u, 0.17 * u), 1 - down);
    const free = inOut(v, 7.15, 0.35, 8.65, 0.3);
    wife.arm('R', hold, (v > 5.4 ? 1 : 0) * (1 - free));
    wife.group.updateMatrix();
    P.copy(wife.handPos('R')).applyMatrix4(wife.group.matrix); P.x += 0.085 * u; P.y -= 0.012 * u; P.z += 0.02 * u;
    plate.position.copy(P).lerp(onTable, down); plate.rotation.x = 0.3 - 0.05 * down;
    fadeWife(shown); fadePlate(shown);
  } };
}
const P0 = new THREE.Matrix4();
export const SCENES = { 'q-this-big-fish': make };
