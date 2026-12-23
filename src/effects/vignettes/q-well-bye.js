// じゃ well then (w1005900): a crossroads in the blue hour. Two colleagues come down the middle street talking and stop under
// the lamp (0-2.6). One looks at her wrist and lifts a hand: well then (2.6-3.6). Both step back, wave at shoulder height (3.6-4.6),
// turn and walk off left and right; after three steps both turn round at once and wave again (5.6-8.6, the long hold), then
// walk on and fade; they fade in again far up the middle street. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow, beam, fader } from './scene-kit.js';
import { floorY, sm, track, place, reachTo, bag, handAt } from './q-come-on-parts.js';
import { crossroads, house, lamp, LAMP } from './q-well-bye-parts.js';
const LOOP = 10;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  group.add(crossroads(u, L), house(u, L, 0.43, 0.24, 0.5, 1), house(u, L, 1.28, 0.27, 0.62, 2), lamp(u, L));
  const pool = glow(u, { color: 0xffd28a, w: 1.1, h: 0.45 }); pool.rotation.x = -Math.PI / 2 + 0.16; pool.position.copy(L(LAMP.x, floorY(0) + 0.012, 0)); group.add(pool);
  const halo = glow(u, { color: 0xffd28a, w: 0.55, h: 0.55 }); halo.position.copy(L(LAMP.x, floorY(LAMP.z) + 1.07, LAMP.z + 0.03)); group.add(halo);
  const cone = beam(u, { len: 1.05, r0: 0.04, r1: 0.42, color: 0xffd9a0 }); cone.rotation.z = -Math.PI / 2; cone.position.copy(L(LAMP.x, floorY(LAMP.z) + 1.05, LAMP.z)); group.add(cone);

  const who = [
    { s: -1, side: 'L', low: 'R', t: toy(u, { age: 'adult', hair: 'bun', hairColor: 'black', glasses: true, outfit: 'suit', top: 0xc4574a, bottom: 0x2b2f44, skirt: true }), bag: bag(u, 0x6b3f22, 0.15, 0.11) },
    { s: 1, side: 'R', low: 'L', t: toy(u, { age: 'adult', hair: 'bob', hairColor: 'chestnut', outfit: 'sweater', top: 0x3f9c8f, bottom: 0x39324a }), bag: bag(u, 0xc99a3e, 0.14, 0.12) },
  ];
  for (const p of who) { p.box = new THREE.Group(); p.box.add(p.t.group); p.t.group.add(p.bag); group.add(p.box); p.fade = fader(p.box); p.sh = shadow(u, { w: 0.26, d: 0.16 }); group.add(p.sh); }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    for (const p of who) {
      const s = p.s, me = p.t, X = (d) => LAMP.x + s * d;
      // [time, x, z, facing]: down the middle street, stop, step back, walk off, turn round, walk on
      const P = track(v, [[0, X(0.18), -0.28, -s * 0.15], [1.9, X(0.21), 0.07, -s * 0.5], [2.6, X(0.21), 0.07, -s * 1.15], [3.7, X(0.21), 0.07, -s * 1.15],
        [4.1, X(0.27), 0.08, -s * 0.9], [4.7, X(0.27), 0.08, -s * 0.9], [5.0, X(0.28), 0.07, s * 1.5], [5.8, X(0.38), 0.02, s * 1.55], [6.2, X(0.39), 0.02, s * 0.8],
        [8.5, X(0.39), 0.02, s * 0.8], [8.9, X(0.41), 0.02, s * 1.55], [10, X(0.53), 0.0, s * 1.55]]);
      me.reset(); me.idle(t + s, LOOP); place(me, u, L, P); me.legs(P.d / 0.34, P.m);
      const talk = 1 - sm(2.3, 2.8, v);
      const watch = s < 0 ? sm(2.55, 2.85, v) - sm(3.05, 3.3, v) : 0;
      const then = sm(3.1, 3.4, v) - sm(3.75, 4.0, v);
      const wave1 = sm(3.95, 4.25, v) - sm(4.7, 4.95, v), wave2 = sm(6.0, 6.45, v) - sm(8.4, 8.75, v);
      const wave = Math.max(wave1, wave2);
      me.face('smile', 0.8); me.blink(bump(v, 1.2 + s * 0.3, 0.18) + bump(v, 7.4, 0.18));
      // heads: to each other while talking and waving
      const yaw = -s * (0.5 * talk * sm(0.2, 0.6, v) + 0.25 * Math.max(wave1, then)) - s * 0.2 * watch + s * 0.0 ;
      me.look(yaw - s * 1.15 * wave2, -0.45 * watch + 0.05 * Math.sin(v * 6) * talk, 0);
      me.lean(0.06 * watch, 0);
      if (watch > 0.001) reachTo(me, p.low === 'R' ? 'L' : 'R', new THREE.Vector3().copy(L(P.x - s * 0.1, floorY(P.z) + 0.5, P.z + 0.17)), watch);
      // talking hands
      if (talk > 0.001 && s < 0) reachTo(me, p.side, L(P.x + 0.1, floorY(P.z) + 0.45 + 0.04 * Math.sin(v * 5), P.z + 0.13), talk * inOut(v, 0.5, 0.4, 1.8, 0.4));
      // "well then": the hand comes up; the waves. The hand stays on the partner's side, clear of the head
      const up = Math.max(wave, watch > 0 ? 0 : then * (s < 0 ? 1 : sm(3.3, 3.55, v)));
      if (up > 0.001) {
        const wg = Math.sin(v * Math.PI * 4) * 0.045 * wave;
        const far = wave2 > 0.001 ? 0.2 : 0.17;
        reachTo(me, p.side, L(P.x - s * far + wg, floorY(P.z) + 0.68, P.z + 0.1), up);
      }
      // the bag hangs from the other hand
      me.arm(p.low, [(p.low === 'L' ? 1 : -1) * 0.14 * u, 0.27 * u, 0.02 * u], 0.75);
      p.bag.position.copy(me.handPos(p.low));
      const seen = sm(0.0, 0.5, v) * (1 - sm(9.35, 9.9, v));
      p.fade(A.u < 0 ? 1 : seen);
      p.sh.position.copy(L(P.x, floorY(P.z) + 0.008, P.z)); p.sh.set(0.55 * seen, 0);
    }
    pool.set(0.55, t / LOOP); halo.set(0.8, t / LOOP); cone.set(0.28, t / LOOP);
  } };
}
export const SCENES = { 'q-well-bye': make };
