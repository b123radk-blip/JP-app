// どちら which way (w1189360): a heath in low sun and a fork, two white paths exactly alike, each behind its dune. A
// traveller with a straw hat, a swimming ring and a picnic basket looks left and steps (1.0-2.6), looks right and steps
// (2.6-4.2), puts a hand behind his ear (4.2-5.5): a gull rises on BOTH sides. He turns to us, both palms up, one to
// each path, and both paths light (5.6-6.4). Hold 6.3-8.8. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { shadow, glow } from './scene-kit.js';
import { fy, openHand, showHand, lightPath, ground } from './q-way-here-parts.js';
import { heath, swimRing, basket, strawHat, gull, MID, RISE, BACK, WAY, DUNE } from './q-way-which-parts.js';
const LOOP = 10, S = 0.83, Z0 = 0.13;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.position.copy(L(0, 0, 0)); group.add(set);
  set.add(ground(u, new THREE.MeshStandardMaterial({ color: 0x8a7a38, roughness: 0.95 }), { x0: 0.18, x1: 1.42, back: BACK, rise: RISE, bumps: 0.004 }), heath(u));
  const sun = glow(u, { color: 0xffd08a, w: 0.9, h: 0.6 }); sun.position.set(MID * u, 0.55 * u, -0.32 * u); set.add(sun);
  const paths = [-1, 1].map((s) => lightPath(u, WAY.slice(1).map(([x, z]) => L(MID + s * (x + 0.012), fy(z, RISE) + 0.008, z)), { width: 0.115, taper: 0.25, pulses: 5, cycles: 8, color: 0xff9500 }));
  paths.forEach((p) => group.add(p.mesh));

  const man = toy(u, { age: 'adult', hair: 'short', hairColor: 'brown', outfit: 'tee', top: 0x2a8f9e, bottom: 0xcdb98c, shoes: 0x5a3a22, shorts: true, mustache: true });
  man.group.scale.setScalar(S); group.add(man.group);
  const torso = man.group.getObjectByName('torso');
  const ringer = swimRing(u); ringer.position.set(0.004 * u, 0.15 * u, 0.004 * u); ringer.rotation.set(Math.PI / 2 - 0.12, 0, 0); ringer.rotation.set(0, 0, -0.78); torso.add(ringer);
  const hat = strawHat(u); hat.position.set(0, man.dims.headY + man.dims.headR * 0.55, -0.012 * u); hat.rotation.x = -0.2; man.head.add(hat);
  const hands = [openHand(u, 0xf3c9a8, -1, 1.45), openHand(u, 0xf3c9a8, 1, 1.45)]; man.group.add(...hands);
  const bag = basket(u); bag.position.set(1.17 * u, fy(0.26, RISE) * u, 0.26 * u); bag.rotation.y = -0.25; set.add(bag);
  const sh = shadow(u, { w: 0.26, d: 0.15 }), sh2 = shadow(u, { w: 0.24, d: 0.14 }); set.add(sh, sh2);
  sh2.position.set(1.17 * u, (fy(0.26, RISE) + 0.005) * u, 0.26 * u); sh2.rotation.x = Math.atan(RISE);
  const birds = [-1, 1].map(() => { const b = gull(u); group.add(b); return b; });

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const left = inOut(v, 0.9, 0.6, 2.4, 0.5), right = inOut(v, 2.6, 0.6, 4.0, 0.5);
    const stepL = inOut(v, 1.5, 0.45, 2.2, 0.45), stepR = inOut(v, 3.2, 0.45, 3.8, 0.45);
    const ear = inOut(v, 4.2, 0.45, 5.4, 0.35), face = EASE.smooth(between(v, 5.6, 6.3)) - EASE.smooth(between(v, 8.8, 9.7));
    const x = MID - 0.11 * stepL + 0.11 * stepR, z = Z0 - 0.03 * (stepL + stepR);
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(x, fy(z, RISE), z));
    // back half to us, turned into the fork; at the end round to face us
    const away = 2.75, yaw = away + 0.95 * left - 0.6 * right;
    man.group.rotation.y = lerp(yaw, 0, face);
    const walk = Math.max(inOut(v, 1.5, 0.15, 1.85, 0.2), inOut(v, 2.2, 0.15, 2.55, 0.2), inOut(v, 3.2, 0.15, 3.55, 0.2), inOut(v, 3.8, 0.15, 4.15, 0.2), inOut(v, 5.6, 0.2, 6.1, 0.2), inOut(v, 8.8, 0.2, 9.5, 0.2));
    man.legs(v * 1.6, walk);
    man.face(face > 0.5 ? 'smile' : 'thinking', face > 0.5 ? 1 : 0.5); man.blink(inOut(v, 0.4, 0.08, 0.48, 0.08) + inOut(v, 7.2, 0.08, 7.28, 0.08));
    man.look(0.75 * left - 0.75 * right + 0.3 * ear, 0.05 * ear - 0.05 * face, 0.12 * ear + 0.13 * inOut(v, 6.8, 0.4, 7.4, 0.4) - 0.13 * inOut(v, 7.6, 0.4, 8.2, 0.4));
    if (ear > 0) man.arm('L', [0.19 * u, 0.67 * u, -0.01 * u], ear);
    if (face > 0) for (const [side, s] of [['R', -1], ['L', 1]]) man.arm(side, [s * 0.34 * u, 0.46 * u, 0.08 * u], face);
    showHand(man, 'R', hands[0], [-1, 0.12, -0.05], face, 1.1);
    showHand(man, 'L', hands[1], [1, 0.12, -0.05], face, 1.1);
    sh.position.set(x * u, (fy(z, RISE) + 0.005) * u, z * u); sh.rotation.x = Math.atan(RISE); sh.set(0.55); sh2.set(0.45);
    const lit = EASE.smooth(between(v, 5.9, 6.4)) * (1 - between(v, 8.8, 9.5));
    paths.forEach((p) => p.set(lit, between(v, 5.9, 7.0), v / LOOP));
    // the gulls: up from behind both dunes together, wheel, and down again
    const up = EASE.smooth(between(v, 4.4, 5.6)) - EASE.smooth(between(v, 8.6, 9.8));
    birds.forEach((b, i) => {
      const s = i ? 1 : -1, sweep = Math.sin((2 * Math.PI * (v - 5.6)) / 3.2) * up;
      b.position.copy(L(MID + s * (DUNE.off - 0.04 + 0.035 * sweep), lerp(0.2, 0.93, up) + 0.02 * Math.sin(2 * Math.PI * v * 0.8), lerp(-0.36, -0.12, up)));
      b.rotation.set(0, -s * 0.55, s * 0.1 * sweep); b.scale.setScalar(1.15); b.visible = up > 0.03;
      b.flap(0.12 + 0.55 * Math.sin(2 * Math.PI * 2.2 * v));
    });
    sun.set(0.3, v / LOOP);
  } };
}
export const SCENES = { 'q-way-which': make };
