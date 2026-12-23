// お腹 belly (w1002610): a big round man sits at the edge of an empty table. His belly rumbles (a dent wanders over it, it
// trembles; bowl, chopsticks, lamp and chair rattle, the cat looks up), 1.0-2.6. He pats it twice and it wobbles like
// pudding (2.9-4.0), silence, then a much bigger rumble with waves over it and the bowl hopping (4.5-6.0). A steaming bowl of
// rice slides in (5.8-6.8), the belly leans to it by itself; hand on the trembling belly, held 6.6-9.1; all runs back by 10.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { shadow, steam } from './scene-kit.js';
import { toy, SKINS } from './toy-people.js';
import { torso, chair, table, TH, emptyBowl, riceBowl, sticks, lamp, cat } from './q-hungry-belly-parts.js';

const LOOP = 10, S = 1.34, TURN = 0.82, SEAT = 0.145, TILT = 0.17;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const man = toy(u, { age: 'adult', hair: 'bald-with-sides', hairColor: 'black', mustache: true, outfit: 'tee', top: 0x3f7f8c, bottom: 0x37456b, shoes: 0x6a4030 });
  man.group.scale.setScalar(S); group.add(man.group);
  const T = man.group.getObjectByName('torso'), plain = T.getObjectByName('toy-torso'); plain.visible = false;
  const B = torso(u, SKINS.light); T.add(B.group);
  const seat = chair(u); seat.scale.y = SEAT / 0.2; man.group.add(seat);

  const desk = new THREE.Group(); desk.position.copy(L(1.19, 0, 0.02)); desk.rotation.x = TILT; desk.scale.setScalar(1.13); group.add(desk);
  desk.add(table(u));
  const empty = emptyBowl(u), rice = riceBowl(u), chop = sticks(u); desk.add(empty, rice, chop);
  const hot = steam(u, { w: 0.16, h: 0.3, n: 4 }); rice.add(hot); hot.position.y = 0.115 * u;
  const light = lamp(u); light.position.copy(L(1.13, 1.27, -0.08)); group.add(light);
  const puss = cat(u); puss.group.scale.setScalar(1.2); puss.group.position.copy(L(0.93, 0, 0.3)); puss.group.rotation.y = -0.35; group.add(puss.group);
  for (const [x, z, w] of [[0.49, 0, 0.56], [1.17, 0.02, 0.75]]) { const s = shadow(u, { w: w * u, d: 0.3 * u }); s.position.copy(L(x, 0.006, z)); s.set(0.6, 0); group.add(s); }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const first = inOut(v, 1.0, 0.35, 2.3, 0.5), big = inOut(v, 4.5, 0.35, 9.0, 0.7);
    const slide = inOut(v, 5.8, 1.0, 9.2, 0.75);
    const shake = Math.min(1, first * 0.75 + big * (1 - 0.25 * between(v, 6.4, 7)));
    const pat = inOut(v, 2.75, 0.35, 3.75, 0.45);
    const tap = bump(v, 3.02, 0.22) + bump(v, 3.45, 0.22);                // hand lifts before each pat
    const hit = wobble(v, 3.13, 1.1, 3.2) + wobble(v, 3.56, 1.0, 3.2);
    const rest = inOut(v, 6.5, 0.5, 9.05, 0.6);                           // the hand back on the belly for the hold
    const hop = big * (bump(v, 4.95, 0.36) + 0.7 * bump(v, 5.45, 0.32) + 0.35 * bump(v, 7.3, 0.28) + 0.35 * bump(v, 8.35, 0.28));

    const w = v * Math.PI * 2 * 5.2;                                      // every rattle runs off this
    const rattle = (i, a) => shake * a * u * Math.sin(w * (1 + 0.13 * i) + i * 2.1);

    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(0.49, 0, 0)); man.group.rotation.y = TURN;
    man.sit(1, SEAT * u); man.lean(-0.04 + 0.06 * slide);
    seat.position.set(rattle(0, 0.005), Math.abs(rattle(1, 0.006)), 0); seat.rotation.z = rattle(2, 0.012) / u;
    man.face('smile', 0.55 + 0.45 * Math.max(pat, rest));
    man.blink(bump(v, 0.5, 0.18) + bump(v, 3.95, 0.2) + bump(v, 7.7, 0.18));
    const glance = inOut(v, 1.35, 0.4, 2.2, 0.4);
    man.look(-0.62 + 0.45 * glance, -0.26 * glance - 0.03, 0.05 * pat);
    const thigh = (s) => [s * 0.215 * u, 0.235 * u, 0.12 * u];
    man.arm('L', [0.23 * u, 0.255 * u, 0.09 * u], 1);
    const on = Math.max(pat, rest), a = thigh(-1), b = [-0.185 * u, (0.29 + 0.035 * tap) * u + rest * rattle(3, 0.006), (0.215 + 0.06 * tap + 0.02 * slide) * u];
    man.arm('R', a.map((x, i) => lerp(x, b[i], on) + (i === 1 ? 0.05 * u * Math.sin(Math.PI * on) : 0)), 1);

    // the belly
    const U = B.U;
    U.uT.value = (v / LOOP) * Math.PI * 2 * 1.6; U.uShake.value = shake;
    U.uWave.value = big * (1 - 0.45 * between(v, 6.0, 6.8));
    U.uPhase.value = 6.5 * Math.sin((v - 4.5) * 3.1);                     // the waves run left to right and back
    const dk = inOut(v, 1.05, 0.3, 2.2, 0.35) + 0.85 * inOut(v, 7.0, 0.3, 8.6, 0.35);
    const dx = 0.62 * Math.sin((v - 1.05) * 4.2), dy = 0.2 + 0.28 * Math.sin((v - 1.05) * 6.1);
    const d = new THREE.Vector3(-0.15 + dx, dy, 0.8).normalize();
    U.uDent.value.set(d.x, d.y, d.z, dk);
    U.uSquash.value = 0.085 * hit + 0.02 * shake * Math.sin(w * 0.5);
    B.group.position.set(rattle(4, 0.003), 0.004 * u * shake * Math.sin(w * 0.7), 0.04 * u * slide);

    // the table things
    desk.position.y = L(0, 0, 0).y + Math.abs(rattle(5, 0.003));
    empty.position.set(0.04 * u + rattle(1, 0.008), TH * u + 0.14 * u * hop + Math.abs(rattle(2, 0.007)), -0.05 * u);
    empty.rotation.z = rattle(3, 0.05) / u + 0.25 * hop * Math.sin(v * 9);
    chop.position.set(0.14 * u + rattle(6, 0.008), TH * u + Math.abs(rattle(7, 0.008)) + 0.04 * u * hop, 0.1 * u); chop.rotation.y = 0.25 + rattle(8, 0.1) / u;
    const x = lerp(0.42, -0.17, slide);
    rice.position.set(x * u + rattle(9, 0.004), TH * u + Math.abs(rattle(4, 0.003)), 0.08 * u);
    const seen = between(v, 5.8, 6.1) * (1 - between(v, 9.7, 9.93));
    rice.visible = seen > 0.01; rice.scale.setScalar(1.2 * EASE.out(seen) || 0.001);
    hot.set(0.9 * seen, (v / LOOP) * 4);
    light.rotation.z = shake * 0.11 * Math.sin(v * Math.PI * 2 * 1.3) + rattle(2, 0.012) / u;
    puss.group.position.y = L(0, 0, 0).y + Math.abs(rattle(6, 0.003));
    const up = inOut(v, 1.25, 0.4, 3.9, 0.5) + inOut(v, 4.65, 0.35, 9.2, 0.6);
    puss.head.rotation.set(-0.5 * up, lerp(0.35, -0.55, up), 0.18 * inOut(v, 3.2, 0.3, 3.9, 0.3));
    puss.tail.rotation.y = 0.35 * Math.sin((v / LOOP) * Math.PI * 2 * 3) * (1 - shake);
  } };
}
export const SCENES = { 'q-hungry-belly': make };
