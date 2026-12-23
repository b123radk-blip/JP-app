// 一緒 "together" (w1163400): a moving day. A man lifts one end of a long sofa: only his end comes up, it goes nowhere.
// A woman walks in, they look at each other, nod, lift at the same instant: the sofa rises level, they carry it in step,
// set it down as one and stand with a hand on it, smiling. Loop 10 s: 0 grip 0.3-1.0, lone lift 1.0-2.4 (set down),
// walk in 2.3-3.5, look 3.4, grip 3.9-4.5, nod 4.5, lift 5.0-5.6, carry 5.6-7.4, down 7.4-8.0, end pose 8.4-9.6, fade.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { sofa, shadow, room, HALF } from './q-together-sofa-parts.js';

const LOOP = 10, FROM = 0.69, GO = 0.2, GAP = 0.13, Z = -0.02, UP = 0.11, Y = new THREE.Vector3(0, 1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  group.add(room(u, L));
  const couch = new THREE.Group(); couch.name = 'couch'; couch.add(sofa(u)); group.add(couch);
  const shade = shadow(u, 0.62, 0.3); group.add(shade);
  const man = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', skin: 'warm', outfit: 'tee', top: 0xe9e6de, bottom: 0x34415e, shoes: 0x5a3a28 });
  const woman = toy(u, { age: 'adult', hair: 'ponytail', hairColor: 'chestnut', outfit: 'tee', top: 0xc9503f, bottom: 0x3b4a66, shoes: 0xf2efe8 });
  const feet = [shadow(u, 0.2, 0.14), shadow(u, 0.2, 0.14)];
  group.add(man.group, woman.group, ...feet);

  // everything that fades between the end and the start of the loop (the room stays)
  const mats = [];
  for (const o of [couch, shade, man.group, woman.group, ...feet]) o.traverse((m) => { if (m.material) mats.push({ m: m.material, o: m.material.opacity, t: m.material.transparent }); });
  let faded = false;
  const fade = (k) => {
    const on = k < 0.999; if (!on && !faded) return;
    for (const s of mats) { const t = on || s.t; if (s.m.transparent !== t) { s.m.transparent = t; s.m.needsUpdate = true; } s.m.opacity = s.o * k; }
    faded = on;
  };

  // a point of the sofa (its own frame, u) in a person's frame
  const q = new THREE.Vector3();
  const onSofa = (who, x, y, z) => { couch.updateMatrix(); return q.set(x * u, y * u, z * u).applyMatrix4(couch.matrix).sub(who.group.position).applyAxisAngle(Y, -who.group.rotation.y).clone(); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { lone: [1.05, 0.55, 'out'], drop: [1.95, 0.4, 'in'], enter: [2.3, 1.25, 'linear'], lift: [5.0, 0.55], carry: [5.6, 1.8], down: [7.4, 0.6], end: [8.0, 0.5] });
    const lone = T.lone - T.drop, up = T.lift - T.down, cx = FROM + GO * T.carry;
    const tug = wobble(v, 1.55, 0.45, 2.4);
    // the sofa: alone it pivots on its far feet; together it rises level
    const tilt = -0.25 * lone * (1 + 0.07 * tug), px = HALF - 0.06;
    const step = inOut(v, 5.6, 0.25, 7.15, 0.25), cycle = 2 * T.carry;
    const rise = UP * up + 0.006 * step * Math.abs(Math.sin(2 * Math.PI * cycle));
    couch.rotation.z = tilt;
    couch.position.copy(L(cx + px - px * Math.cos(tilt) + 0.008 * tug * lone, rise - px * Math.sin(tilt), Z));
    shade.position.copy(L(cx, 0.003, Z)); shade.material.opacity = 0.62 - 0.22 * up / 1;
    shade.scale.setScalar(1 - 0.1 * up);

    const together = timeline(v, { a: [3.9, 0.55] }).a * (1 - between(v, 8.05, 8.55));
    const nod = bump(v, 4.5, 0.4);
    for (const who of [man, woman]) { who.reset(); who.idle(t, LOOP); }

    // the man: bends and grips, fails, straightens; then again with her
    const solo = inOut(v, 0.35, 0.6, 2.4, 0.45), gm = Math.max(solo, together);
    const bendM = Math.max(solo * (1 - 0.55 * lone), together * (1 - 0.75 * up));
    man.group.position.copy(L(cx - HALF - GAP + 0.01 * tug * lone, 0, Z));
    const turnEnd = inOut(v, 7.95, 0.5, 9.7, 0.2);
    man.group.rotation.y = lerp(1.0, 0.5, turnEnd);
    man.legs(cycle, step);
    man.lean(0.52 * bendM - 0.08 * lone * solo, 0); man.hop(-0.05 * bendM * u);
    // the woman: comes in from the right, faces him across the sofa
    const here = between(v, 2.3, 2.55), inWalk = 1 - T.enter, walkIn = inOut(v, 2.3, 0.2, 3.35, 0.2);
    woman.group.visible = feet[1].visible = here > 0;
    woman.group.position.copy(L(cx + HALF + GAP + 0.19 * inWalk, 0, Z));
    woman.group.rotation.y = lerp(-1.0, -0.5, turnEnd) - 0.3 * walkIn;
    if (v < 4) woman.legs(T.enter * 1.5, walkIn); else woman.legs(cycle, step);
    const bendW = together * (1 - 0.75 * up);
    woman.lean(0.52 * bendW, 0); woman.hop(-0.05 * bendW * u);

    // hands: under the arm rolls while lifting, one hand on the back's corner at the end
    const rest = timeline(v, { a: [8.15, 0.5] }).a;
    const grip = (who, side, s, z) => onSofa(who, s * (HALF + 0.012), 0.19, z);
    man.arm('L', grip(man, 'L', -1, -0.07), gm); man.arm('R', grip(man, 'R', -1, 0.075), gm);
    woman.arm('R', grip(woman, 'R', 1, -0.07), together); woman.arm('L', grip(woman, 'L', 1, 0.075), together);
    if (rest > 0) {
      man.arm('L', onSofa(man, -0.205, 0.375, -0.075), rest);
      woman.arm('R', onSofa(woman, 0.205, 0.375, -0.075), rest);
    }

    // heads: at the sofa, at each other, and out at the viewer's side when it is done
    const meet = inOut(v, 3.35, 0.35, 4.55, 0.4), carryLook = inOut(v, 5.35, 0.4, 7.3, 0.4);
    const done = inOut(v, 8.3, 0.4, 9.7, 0.2);
    const eyes = Math.max(meet, carryLook);
    man.look(0.55 * eyes + 0.1 * done, -0.32 * gm * (1 - eyes) + 0.12 * bendM * (1 - eyes) - 0.28 * nod, 0);
    woman.look(-0.55 * eyes - 0.1 * done, -0.22 * together * (1 - eyes) - 0.28 * nod, 0);
    const happy = Math.max(inOut(v, 3.6, 0.4, 9.7, 0.2), 0);
    if (happy > 0) { man.face('smile', happy); woman.face('smile', happy); } else man.face('thinking', inOut(v, 1.5, 0.4, 3.2, 0.3));
    man.blink(bump(v, 0.5, 0.2) + bump(v, 8.9, 0.2)); woman.blink(bump(v, 3.7, 0.2) + bump(v, 9.05, 0.2));

    for (const [i, who] of [man, woman].entries()) feet[i].position.copy(who.group.position).y += 0.004 * u;
    fade(A.u < 0 || (A.n === 0 && v < 1) ? 1 : Math.min(between(v, 0, 0.35), 1 - between(v, 9.65, 10)));
  } };
}
export const SCENES = { 'q-together-sofa': make };
