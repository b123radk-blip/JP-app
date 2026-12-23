// 警官 police officer (w1252330): a wet street in blue evening light. An officer (cap, gold badge, white gloves, belt,
// radio) stands before his patrol car, red roof light turning softly. A small blue car comes from the right (0.2-2.0);
// he steps out, raises his flat white hand (0.8-1.6) and the car brakes, dips and stands. Held to 6.8: with a red baton
// he waves an old lady across in front of it (3-5.6), salutes her, she nods (6.1-7). He waves the car on (7.4-9). 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { shadow, fader } from './scene-kit.js';
import { car, cap, gear, mitten, flatHand, baton, shoppingBag, street, lights } from './q-police-stop-parts.js';

const LOOP = 10, OX = 0.7;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'world'; world.position.copy(L(OX, 0.03, 0)); world.rotation.x = 0.13; group.add(world);
  const P = (x, y, z) => new THREE.Vector3((x - OX) * u, y * u, z * u);

  const road = street(u); road.position.copy(P(OX, 0, 0)); world.add(road);
  // blurred town lights far behind, in two layers that breathe against each other
  const HUES = [0x4a86ff, 0x66c8ff, 0xffc870, 0x3a5cd8, 0xff8a60];
  const bokeh = [0, 1].map((n) => {
    const list = [];
    for (let i = n; i < 22; i += 2) { const s = 0.08 + 0.1 * rand(i, 1); list.push([0.42 + (i % 11) * 0.1 + 0.05 * rand(i, 2), 0.24 + (i < 11 ? 0.06 : 0.5) + 0.3 * rand(i, 3), -0.6, s, s, HUES[i % 5], 0.55, false, 0.35]); }
    if (!n) list.push([0.85, 0.3, -0.62, 1.4, 1.2, 0x2c5cc0, 0.7]);
    const m = lights(u, list, 'bokeh'); m.position.copy(L(0, 0, 0)); group.add(m); return m;
  });
  const patrol = car(u, { paint: 0xf4f6fa, lower: 0x141821, police: true });
  patrol.group.position.copy(P(0.36, 0, -0.24)); patrol.group.rotation.y = 0.85; world.add(patrol.group);
  const blue = car(u, { paint: 0x2f86e0 }); world.add(blue.group); blue.group.scale.setScalar(0.94); const blueFade = fader(blue.group);

  const cop = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', outfit: 'uniform', cap: false, top: 0x233668, bottom: 0x1d2a52, shoes: 0x15151c });
  world.add(cop.group);
  cop.head.add(cap(u, cop.dims.headR / u, cop.dims.headY / u));
  cop.group.getObjectByName('torso').add(gear(u));
  const gloveR = mitten(u), gloveL = mitten(u), flat = flatHand(u), stick = baton(u); cop.group.add(gloveR, gloveL, flat, stick.group);
  flat.scale.setScalar(1.2);

  const lady = toy(u, { age: 'elder', hair: 'bun', outfit: 'sweater', skirt: true, top: 0xc8607a, bottom: 0x6a5a78 });
  lady.group.scale.setScalar(0.72); world.add(lady.group);
  const bag = shoppingBag(u); lady.group.add(bag);
  const ladyFade = fader(lady.group);
  const under = [0.19, 0.55, 0.16].map((w) => { const s = shadow(u, { w, d: w * 0.6 }); world.add(s); return s; });

  const DIR = new THREE.Vector3(-0.8, 0, 0.6), YAW = Math.atan2(DIR.x, DIR.z);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const T = timeline(v, { come: [0.2, 1.9, 'out'], step: [0.5, 0.8], stop: [0.8, 0.7], down: [6.9, 0.7], go: [7.6, 1.7, 'in'], home: [9.0, 0.8] });
    bokeh.forEach((b, i) => b.set(0.85 + 0.15 * Math.sin(2 * Math.PI * ((i + 1) * ph + i * 0.5))));

    // the patrol light turns slowly: a soft swell, never a flash
    const turn = Math.sin(2 * Math.PI * v / 2);
    patrol.red.set(0.55 + 0.3 * turn); patrol.red.position.x = 0.06 * u * Math.cos(2 * Math.PI * v / 2); patrol.lamps.set(0.15);

    // the blue car: from the right, brakes, dips, waits, drives on and fades
    const back = (1 - T.come) * 0.75, on = T.go * 0.26;
    const at = P(1.2, 0, -0.09).addScaledVector(DIR, (on - back) * u);
    blue.group.position.copy(at); blue.group.rotation.order = 'YXZ';
    blue.group.rotation.set(0.07 * bump(v, 1.75, 0.5) - 0.025 * bump(v, 2.25, 0.4), YAW, 0);
    blueFade(between(v, 0.2, 0.9) * (1 - between(v, 8.6, 9.4)));
    blue.lamps.set(0.85 * between(v, 0.2, 0.9) * (1 - between(v, 8.6, 9.4)));

    // the officer
    const stepOut = T.step - T.home, up = T.stop - T.down;
    const wave = inOut(v, 2.8, 0.5, 5.4, 0.45), salute = inOut(v, 6.0, 0.45, 6.95, 0.4), onW = inOut(v, 7.3, 0.4, 8.7, 0.5);
    cop.reset(); cop.idle(t, LOOP);
    cop.group.position.copy(P(lerp(0.54, 0.58, stepOut), 0, lerp(0.03, 0.13, stepOut))); cop.group.rotation.y = 0.28;
    cop.legs(v * 2.2, bump(v, 0.5, 0.8) + bump(v, 9.0, 0.8));
    cop.face(salute > 0.3 ? 'smile' : 'neutral', 1); cop.blink(bump(v, 1.9, 0.18) + bump(v, 5.3, 0.18) + bump(v, 8.9, 0.18));
    const toLady = inOut(v, 3.0, 0.6, 6.9, 0.5);
    cop.look(lerp(0.42 * T.stop * (1 - between(v, 8.6, 9.4)), 0.2, toLady), -0.1 * salute, 0);
    cop.arm('L', [0.23 * u, 0.86 * u, 0.12 * u], up);
    // right hand: baton waving to the left, then the salute, then waving the car on
    const sw = 0.5 - 0.5 * Math.cos(2 * Math.PI * (v - 3) / 0.95);
    if (wave > 0) cop.arm('R', [lerp(-0.22, -0.36, sw) * u, lerp(0.47, 0.6, sw) * u, lerp(0.24, 0.07, sw) * u], wave);
    else if (salute > 0) cop.arm('R', [-0.2 * u, 0.75 * u, 0.08 * u], salute);
    else if (onW > 0) { const s2 = 0.5 - 0.5 * Math.cos(2 * Math.PI * (v - 7.3) / 0.7); cop.arm('R', [lerp(-0.12, -0.34, s2) * u, lerp(0.48, 0.62, s2) * u, 0.16 * u], onW); }

    const hR = cop.handPos('R'), hL = cop.handPos('L');
    gloveR.position.copy(hR); gloveL.position.copy(hL);
    const open = up > 0.45; gloveL.visible = !open; flat.visible = open;
    flat.position.copy(hL); flat.position.y += 0.012 * u; flat.rotation.set(0, 0.25, -0.12);
    // the baton hangs on his belt until he takes it
    const held = between(wave, 0.05, 0.5);
    stick.group.position.set(-0.115 * u, 0.36 * u, 0.02 * u).lerp(hR, held); stick.group.position.z += 0.03 * u * held;
    stick.group.rotation.set(0, 0, lerp(Math.PI - 0.12, lerp(0.75, 1.4, sw), held));
    stick.lit.set(0.25 + 0.55 * held);

    // the old lady crosses in front of the car
    const k1 = between(v, 2.9, 5.9), k2 = between(v, 7.0, 8.2), walking = inOut(v, 2.9, 0.3, 5.6, 0.3) + inOut(v, 7.0, 0.3, 7.9, 0.3);
    const a = k1 + 0.0, lx = lerp(0.97, 0.86, a) - 0.04 * k2, lz = lerp(-0.34, 0.17, a) + 0.14 * k2;
    lady.reset(); lady.idle(t, LOOP);
    lady.group.position.copy(P(lx, 0, lz));
    const nod = inOut(v, 6.0, 0.4, 6.6, 0.4);
    lady.group.rotation.y = -0.22 - 0.35 * nod;
    lady.legs(a * 3.6 + k2 * 1.2, walking);
    lady.face('smile', 1); lady.blink(bump(v, 4.3, 0.18)); lady.look(-0.3 * nod, -0.38 * bump(v, 6.35, 0.7), 0); lady.lean(0.12 * bump(v, 6.35, 0.7), 0);
    lady.arm('L', [0.15 * u, 0.32 * u, 0.07 * u], 1);
    bag.position.copy(lady.handPos('L')); bag.position.z += 0.015 * u;
    const seen = between(v, 2.7, 3.3) * (1 - between(v, 7.4, 8.2));
    ladyFade(seen);

    under[0].position.copy(cop.group.position).y = 0.006 * u; under[0].set(1, ph);
    under[1].position.copy(at).y = 0.005 * u; under[1].rotation.y = YAW + Math.PI / 2; under[1].set(between(v, 0.2, 0.9) * (1 - between(v, 8.6, 9.4)), ph);
    under[2].position.copy(lady.group.position).y = 0.007 * u; under[2].set(seen, ph);
  } };
}
export const SCENES = { 'q-police-stop': make };
