// あの that over there (w1000420): a tall blue feathered hat sits on the topmost shelf at the back of the hat shop, small,
// in one beam of light, far from both. They turn their backs half to us and look up; she points up and away, he shades
// his eyes, fetches a ladder and leans it under the hat: far too short. Loop 10 s: 0 turn, 0.8 point, 1.6 shade,
// 2.6 to the ladder, 3.6 carry, 5 lean, 5.8..8.8 hold, 8.8..10 back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { still, pillow, ball } from './toy-people-kit.js';
import { glow, beam, fader } from './scene-kit.js';
import { shop, lamp, hat, blockHead, woman, keeper, inLocal, forefinger, BRASS } from './q-hat-this-parts.js';

const LOOP = 10, BLUE = 0x2f74f0;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  group.add(shop(u, L, { h: 1.2, wall: 0x173a30, panels: 3 }));
  const l = lamp(u, { k: 0.35 }); l.position.copy(L(0.42, 0.98, -0.33)); group.add(l);
  // tall shelving, up to the cornice
  const wood = [], W = 0x4a2414;
  for (const x of [-0.37, 0.37]) wood.push([pillow(0.035, 1.02, 0.09, 0.2).translate(x, 0.51, 0), W], [ball(0.024, x, 1.035, 0), BRASS]);
  for (const y of [0.34, 0.63, 0.92]) wood.push([pillow(0.76, 0.028, 0.11, 0.2).translate(0, y, 0.006), W], [pillow(0.75, 0.008, 0.008, 0.5).translate(0, y, 0.064), BRASS]);
  const shelves = still(u, wood, 'shelves', { glow: 0.16 }); shelves.position.copy(L(0.92, 0, -0.39)); group.add(shelves);
  for (const [x, y, k, c] of [[0.67, 0.354, 'bowler', 0x5a3a2a], [0.93, 0.354, 'sun', 0x8a7a62], [1.17, 0.354, 'top', 0x26222c], [0.72, 0.644, 'beret', 0x6a2a2a], [1.14, 0.644, 'fedora', 0x4a4650]]) {
    const h = hat(u, k, c, { glowK: 0.1 }); h.scale.setScalar(0.72); h.position.copy(L(x, y, -0.38)); group.add(h);
  }
  const stand = blockHead(u); stand.position.copy(L(0.94, 0.644, -0.39)); stand.scale.setScalar(0.85); group.add(stand);
  // the one hat, far up
  const HAT = L(0.88, 0.938, -0.36), blue = hat(u, 'plume', BLUE, { glowK: 0.55 }); blue.position.copy(HAT); blue.scale.setScalar(0.92); blue.rotation.x = 0.06; group.add(blue);
  const ray = beam(u, { len: 0.34, r0: 0.03, r1: 0.17, color: 0xffe2a8 }); ray.rotation.z = -Math.PI / 2 + 0.28; ray.position.copy(L(0.79, 1.24, -0.33)); group.add(ray);
  const halo = glow(u, { color: 0xffd488, w: 0.52, h: 0.46, power: 1.6 }); halo.position.copy(HAT).add(V(0.03, 0.09, -0.03)); group.add(halo);

  // a short ladder: feet at its origin
  const rungs = [], wl = 0xc08a4c;
  for (const x of [-0.07, 0.07]) rungs.push([pillow(0.026, 0.48, 0.03, 0.25).translate(x, 0.24, 0), wl], [pillow(0.034, 0.024, 0.04, 0.4).translate(x, 0.01, 0), 0x2a1a14]);
  for (let i = 1; i <= 5; i++) rungs.push([pillow(0.14, 0.022, 0.034, 0.35).translate(0, i * 0.082, 0), wl]);
  const ladder = still(u, rungs, 'ladder', { glow: 0.3 }); group.add(ladder); const fade = fader(ladder);

  const her = woman(u), him = keeper(u); group.add(her.group, him.group);
  const tip = forefinger(u, her, 'R');
  const HOME = L(1.34, 0, -0.22), FOOT = L(0.84, 0, -0.2);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const turnH = inOut(v, 0.2, 0.8, 8.9, 0.9), point = inOut(v, 0.9, 0.8, 8.8, 0.8), turnM = inOut(v, 0.9, 0.8, 9.1, 0.8);
    const shade = inOut(v, 1.6, 0.6, 2.6, 0.4) + inOut(v, 6.1, 0.6, 8.8, 0.5);
    const go = EASE.smooth(between(v, 2.8, 3.6)), carry = EASE.smooth(between(v, 3.8, 5.0)), away = EASE.smooth(between(v, 5.5, 6.1)), back = EASE.smooth(between(v, 8.9, 9.9));
    const lean = EASE.smooth(between(v, 4.9, 5.4));
    her.reset(); her.idle(t, LOOP); him.reset(); him.idle(t + 2.4, LOOP);

    her.group.position.copy(L(0.4, 0, 0.1)); her.group.rotation.y = lerp(0.45, 2.02, turnH);
    her.face('neutral', 1); her.blink(bump(v, 0.1, 0.2) + bump(v, 4.2, 0.2) + bump(v, 7.6, 0.2));
    her.look(0.25 * turnH, 0.42 * turnH + 0.04 * bump(v, 6.8, 0.6), 0); her.lean(-0.05 * point, 0);
    const aim = HAT.clone().add(V(-0.04, 0.02 + 0.015 * (bump(v, 2.0, 0.3) + bump(v, 7.0, 0.35)), 0));
    if (point > 0) her.arm('R', inLocal(her, aim), point);
    tip(point > 0.55 ? (point - 0.55) / 0.45 : 0, inLocal(her, aim));

    // him: at his place, to the ladder, under the hat with it, a step back; home again at the end
    const spot = L(1.14, 0, -0.04), take = L(1.24, 0, -0.14), set = L(1.0, 0, -0.1), stay = L(1.14, 0, 0.0);
    const p = spot.clone().lerp(take, go).lerp(set, carry).lerp(stay, away).lerp(spot, back);
    him.group.position.copy(p);
    const atLadder = inOut(v, 2.7, 0.4, 5.4, 0.5);
    let yaw = lerp(-0.45, -1.95, turnM); yaw = lerp(yaw, 1.5, inOut(v, 2.7, 0.4, 3.5, 0.4)); yaw = lerp(yaw, -1.75, inOut(v, 3.7, 0.4, 5.4, 0.5));
    him.group.rotation.y = yaw;
    const walk = bump(v, 2.8, 0.8) + bump(v, 3.8, 1.2) + bump(v, 5.5, 0.6) + bump(v, 8.9, 1.0);
    him.legs(v * 2, Math.min(1, walk * 1.6));
    him.face('neutral', 1); him.blink(bump(v, 2.2, 0.2) + bump(v, 6.9, 0.2));
    him.look(0.1 * turnM, 0.4 * turnM * (1 - atLadder), 0);

    // the ladder: standing at the right, carried over, leant against the shelves
    const held = inOut(v, 3.35, 0.4, 5.2, 0.4);
    const lp = HOME.clone().lerp(FOOT, carry); lp.y += 0.045 * u * held;
    const home = v > 9.4; ladder.position.copy(home ? HOME : lp);
    ladder.rotation.set(home ? -0.22 : -0.22 * (1 - held * 0.6) - 0.02 * lean, 0, home ? 0 : 0.04 * bump(v, 5.4, 0.4));
    fade(1 - inOut(v, 8.8, 0.55, 9.4, 0.5));
    const grip = lp.clone().add(V(0, 0.34, 0));
    if (held > 0) { him.arm('L', inLocal(him, grip.clone().add(V(0.07, 0, 0))), held); him.arm('R', inLocal(him, grip.clone().add(V(-0.07, -0.05, 0))), held); }
    if (shade > 0) him.arm('L', V(0.07, 0.775, 0.14), shade);

    ray.set(0.8 + 0.2 * point, v / LOOP); halo.set(0.55 + 0.12 * point);
  } };
}
export const SCENES = { 'q-hat-over-there': make };
