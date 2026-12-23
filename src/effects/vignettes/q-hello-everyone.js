// 皆さん "everyone (polite)" (w1202170): a small dark theatre seen from the stage. A woman in a bright blue dress steps
// into the spotlight (0 - 1.4) and turns to the house. She opens both arms wide (1.9), takes all the rows in; row after
// row lights warm and faces lift (2.1 - 3.5); she bows (3.6); every one of the 55 waves back, the wave running left to
// right (3.9 ->). Held until 8.6: her open arms before a whole lit, waving house. Then she leaves and the house dims.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, beam, shadow } from './scene-kit.js';
import { stroll } from './q-what-kind-dog-parts.js';
import { house } from './q-hello-everyone-parts.js';

const LOOP = 10, MID = 0.82, Z = 0.33;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const hall = house(u, L); group.add(hall.group);
  const her = toy(u, { age: 'adult', hair: 'bun', hairColor: 'chestnut', outfit: 'dress', top: 0x1f7cf0, shoes: 0x16388a });
  her.group.scale.setScalar(0.93); group.add(her.group);
  const cone = beam(u, { len: 1.2, r0: 0.04, r1: 0.26, color: 0xfff0c8 }); cone.rotation.z = -Math.PI / 2; cone.position.copy(L(MID, 1.2, Z)); group.add(cone);
  const pool = glow(u, { color: 0xffe2a8, w: 0.6, h: 0.14 }); pool.position.copy(L(MID, 0.012, Z + 0.03)); group.add(pool);
  const warm = glow(u, { color: 0xffa548, w: 1.5, h: 1.1 }); warm.position.copy(L(0.9, 0.55, -0.46)); group.add(warm);
  const foot = shadow(u, { w: 0.22, d: 0.14 }); group.add(foot);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const come = stroll(v, 0.1, 1.3, 1.32, MID), go = stroll(v, 8.95, 0.7, MID, 1.32), w = v < 5 ? come : go;
    const turned = inOut(v, 1.3, 0.55, 8.75, 0.35);                // 1: facing the house (her back to us)
    const open = inOut(v, 1.85, 0.75, 8.55, 0.6), bow = inOut(v, 3.55, 0.45, 4.3, 0.55);
    const scan = -inOut(v, 2.2, 0.5, 2.7, 0.6) + inOut(v, 2.8, 0.7, 3.4, 0.4) + 0.6 * inOut(v, 5.2, 0.7, 6.0, 0.6) - 0.6 * inOut(v, 6.8, 0.7, 7.6, 0.6);
    her.reset(); her.idle(t, LOOP);
    her.group.position.copy(L(w.x, 0, Z)); foot.position.copy(L(w.x, 0.006, Z)); foot.set(0.7);
    // walking she is side on; then she turns her back to us and faces the rows
    her.group.rotation.y = lerp(-Math.PI / 2, -Math.PI - 0.12, turned);
    if (v >= 8.75) her.group.rotation.y = lerp(Math.PI / 2, Math.PI - 0.12, turned);
    if (v >= 9.55) { const k = between(v, 9.55, LOOP); her.group.rotation.y = Math.PI / 2 - Math.PI * k * k * (3 - 2 * k); }   // round again, to start over
    her.legs(w.phase, w.k);
    her.lean(0.6 * bow, 0);
    her.look(-0.75 * scan * open, 0.08 * open - 0.25 * bow, 0);
    her.face('smile', 1); her.blink(bump(v, 0.9, 0.18) + bump(v, 6.4, 0.18));
    const sweep = 0.05 * scan * open;
    for (const [side, s] of [['L', 1], ['R', -1]]) her.arm(side, [(s * 0.36 + sweep) * u, (0.575 - 0.12 * bow) * u, 0.05 * u], open);
    cone.set(0.3 + 0.12 * turned); pool.set(0.55); warm.set(0.3 * between(v, 2.1, 3.6) * (1 - between(v, 8.7, 9.6)));
    // the house
    const off = between(v, 8.7, 9.7);
    for (const p of hall.people) {
      const at = 2.15 + p.r * 0.3 + Math.abs(p.x - 0.85) * 0.25;                 // row after row, from her outwards
      const lit = between(v, at, at + 0.35) * (1 - off), up = lit;
      const go2 = 3.75 + (p.x - 0.25) * 1.1 + 0.04 * p.r;                        // the wave: left to right
      const raise = inOut(v, go2, 0.35, 8.35 + 0.3 * rand(p.i, 8), 0.45);
      const swing = Math.sin(2 * Math.PI * (1.25 * (v - go2)));
      const turn = (w.x - p.x) * 0.45 * up;
      hall.set(p, lit, up, raise, swing, turn);
    }
    hall.commit();
  } };
}
export const SCENES = { 'q-hello-everyone': make };
