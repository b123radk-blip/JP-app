// では well then, let us begin (w1008450): a dark concert hall. The orchestra is still tuning, bows going every which way and
// heads turning, while the white-haired conductor steps up (0-1), bows to the house, turns (1-2.6), taps his stand twice (2.9, 3.25)
// and slowly raises both arms: every head turns to him, every bow lifts and stops, the light gathers (3.6-4.6). 4.6-7.2 the
// breathless hold. His arms fall (7.3), all bows move as one in warm light (7.5-9), then he steps down and they fidget. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp } from './timeline.js';
import { places } from './helpers.js';
import { still, pillow } from './toy-people-kit.js';
import { toy } from './toy-people.js';
import { glow, beam } from './scene-kit.js';
import { floorY, sm, track, place, stick, orb, box, prop } from './q-come-on-parts.js';
import { hall, podium, desk, player, harpAndDrum } from './q-lets-begin-parts.js';
const LOOP = 10;
const POD = { x: 0.45, z: 0.1 };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  group.add(hall(u, L), podium(u, L, POD.x, POD.z), desk(u, L, 0.66, 0.13), harpAndDrum(u, L));
  // [kind, x, z, riser]: a half circle of players facing the conductor
  const seats = [['violin', 0.86, -0.2, 0.08], ['violin', 1.13, -0.17, 0.11], ['violin', 1.36, -0.08, 0.06], ['cello', 0.99, 0.08, 0], ['cello', 1.3, 0.14, 0]];
  const players = seats.map(([kind, x, z, up], i) => {
    const p = player(u, kind, i); p.g.position.copy(L(x, floorY(z) + up, z)); p.g.rotation.y = 0.12 + 0.06 * i; group.add(p.g);
    return { ...p, kind };
  });
  group.add(prop(u, L, seats.filter((q) => q[3]).map(([, x, z, up]) => box(0.2, up, 0.16, x, floorY(z) + up / 2 - 0.004, z, 0x3a2416)), 'risers'));
  const man = toy(u, { age: 'adult', hair: 'curly', hairColor: 'white', outfit: 'suit', top: 0x151722, bottom: 0x151722, shoes: 0x0c0a0a, tie: 0xf4f0e6, trim: 0xf4f0e6 });
  man.group.add(still(u, [-1, 1].map((s) => [pillow(0.058, 0.19, 0.02, 0.45).rotateZ(s * 0.13).rotateX(0.16).translate(s * 0.036, 0.215, -0.072), 0x151722]), 'tails'));
  const baton = still(u, [stick([[0, 0, 0], [0, 0.19, 0]], 0.0055, 0xfff6de), orb(0.014, 0, 0, 0, 0xc98a4a)], 'baton', { glow: 0.85 });
  man.group.add(baton); group.add(man.group);
  const spot = beam(u, { len: 1.1, r0: 0.04, r1: 0.24, color: 0xfff0cc }); spot.rotation.z = -Math.PI / 2; spot.position.copy(L(POD.x, 1.19, POD.z)); group.add(spot);
  const spotPool = glow(u, { color: 0xffe6b0, w: 0.52, h: 0.22 }); spotPool.rotation.x = -Math.PI / 2 + 0.16; spotPool.position.copy(L(POD.x, floorY(POD.z) + 0.07, POD.z)); group.add(spotPool);
  const aura = glow(u, { color: 0xffd08a, w: 0.75, h: 1.0 }); aura.position.copy(L(POD.x, 0.62, -0.06)); group.add(aura);
  const warm = glow(u, { color: 0xffa648, w: 1.5, h: 1.2 }); warm.position.copy(L(1.04, 0.45, -0.38)); group.add(warm);
  const Y = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const onPod = sm(0.35, 1.0, v) - sm(9.1, 9.8, v);
    const P = track(v, [[0, 0.3, 0.14, 0.9], [0.3, 0.3, 0.14, 0.9], [1.05, POD.x, POD.z, 0.1], [2.0, POD.x, POD.z, 0.1], [2.6, POD.x, POD.z, 1.05], [3.6, POD.x, POD.z, 1.05], [4.6, POD.x, POD.z, 0.45], [7.2, POD.x, POD.z, 0.45], [7.6, POD.x, POD.z, 1.0], [9.0, POD.x, POD.z, 1.0], [9.9, 0.3, 0.14, 0.9]]);
    man.reset(); man.idle(t, LOOP); place(man, u, L, P, 0.062 * onPod); man.legs(P.d / 0.28, P.m);
    const bow = sm(1.15, 1.5, v) - sm(1.75, 2.05, v);
    man.lean(0.65 * bow + 0.1 * (sm(2.7, 2.9, v) - sm(3.4, 3.7, v)) - 0.07 * (sm(5.6, 6.3, v) - sm(7.2, 7.4, v)) + 0.16 * bump(v, 7.3, 0.6), 0);
    man.face('neutral', 1); man.blink(bump(v, 0.8, 0.18) + bump(v, 8.6, 0.18));
    const raise = sm(3.6, 4.7, v), fall = sm(7.25, 7.6, v), rest = sm(8.9, 9.4, v);
    man.look(-0.15 * (1 - bow) + 0.5 * (raise - fall), -0.3 * bow - 0.2 * (sm(2.7, 2.9, v) - sm(3.4, 3.7, v)) + 0.12 * (raise - fall));
    // both arms up and apart, slowly; down on the beat, then two easy strokes
    const up = raise - fall, beat = Math.sin((v - 7.6) * Math.PI * 1.9) * (sm(7.6, 7.9, v) - sm(8.8, 9.1, v));
    const arms = Math.max(up, sm(7.25, 7.6, v) * (1 - rest));
    for (const [s, side] of [[1, 'L'], [-1, 'R']]) {
      const y = lerp(0.36, 0.68, up) + 0.07 * beat, x = s * lerp(0.13, 0.27, up + 0.4 * Math.abs(beat));
      if (arms > 0.001) man.arm(side, [x * u, y * u, lerp(0.14, 0.07, up) * u], arms);
    }
    // two taps on the stand with the baton
    const tapping = sm(2.55, 2.85, v) - sm(3.4, 3.65, v), tap = bump(v, 2.85, 0.24) + bump(v, 3.17, 0.24);
    if (tapping > 0.001) man.arm('R', [-0.04 * u, (0.52 - 0.08 * tap) * u, 0.17 * u], tapping);
    baton.position.copy(man.handPos('R')); baton.position.z += 0.03 * u;
    baton.rotation.set(lerp(1.25 + 0.3 * tap * tapping, 0.35, up) + 0.5 * sm(7.25, 7.6, v) * (1 - rest), 0, lerp(0.15, 0.45, up));

    const lit = sm(3.7, 4.8, v) - sm(7.4, 7.9, v), music = sm(7.45, 7.9, v) - sm(9.1, 9.7, v);
    spot.set(0.16 + 0.34 * lit, t / LOOP); spotPool.set(0.25 + 0.6 * lit, t / LOOP); aura.set(0.4 * lit, t / LOOP); warm.set(1.1 * music + 0.08, t / LOOP);
    // the players: fidgeting, then still with bows in the air, then one stroke together
    players.forEach((p, i) => {
      const ready = sm(3.75 + 0.1 * i, 4.5 + 0.08 * i, v) - sm(7.3, 7.55, v), loose = 1 - sm(3.6, 4.3, v) + sm(9.2, 9.8, v);
      const together = sm(7.35, 7.6, v) - sm(9.0, 9.4, v);
      const w = (2 * Math.PI / LOOP) * (9 + (i * 3) % 7);
      const tune = loose * (0.22 * Math.sin(w * t + i * 2.2) + 0.1 * Math.sin(w * 1.6 * t + i));
      const stroke = together * 0.34 * Math.sin((v - 7.6) * Math.PI * 1.9);
      const cello = p.kind === 'cello';
      p.arm.rotation.set(tune * 0.3 + 0.0, 0, tune + stroke + ready * (cello ? -0.55 : -0.5));
      p.arm.position.y = ((cello ? 0.405 : 0.475) + 0.085 * ready) * u;
      const off = loose * (1 - sm(3.6, 4.2, v) + sm(9.2, 9.8, v));
      p.head.rotation.set(0, off * (0.9 * Math.sin((2 * Math.PI * (2 + (i % 3)) * t) / LOOP + i * 1.9)), off * 0.25 * Math.sin((2 * Math.PI * 3 * t) / LOOP + i) - 0.12 * ready + 0.1 * together * Math.sin((v - 7.6) * 6));
    });
  } };
}
export const SCENES = { 'q-lets-begin': make };
