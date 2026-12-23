// いかが "how about; would you like" (w2845606): お茶はいかがですか. A night train's dining car. A steward comes up to us with a
// silver tray, bows, holds it out near, lifts the lid (steam), tilts his head and invites with an open hand; pours a cup,
// turns its handle to us and pushes it nearer; waits, head tilted the other way. 10 s: 0-1.3 comes, 1.3-2.3 bow, 2.3-4.2 lid and
// invitation, 4.4-6.4 pour, 6.5-7.2 handle and push, 7.2-9.2 held, 9.2-10 back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { mat, steam, glow, shadow } from './scene-kit.js';
import { floor, floorY, bigHand, onHand, segment } from './q-how-look-parts.js';
import { car, service } from './q-how-about-tea-parts.js';

const LOOP = 10, X = 0.84;
const ease = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  group.add(floor(u, L, { x0: 0.3, x1: 1.36, material: mat.cloth(u, 0x4a1a22) }));
  const room = car(u, L); group.add(room.group);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'weddingSuit', top: 0xf4f0e6, bottom: 0x1c1c26, tie: 0x141418, mustache: true });
  group.add(man.group);
  const gloveR = bigHand(u, 'flat', 0xf6f4ee, 1), gloveL = bigHand(u, 'flat', 0xf6f4ee, -1); man.group.add(gloveR, gloveL);
  const S = service(u); group.add(S.tray);
  const stream = segment(u, new THREE.MeshStandardMaterial({ color: 0xc8641c, emissive: 0x803808, roughness: 0.2 }), 0.008, 0.006, 'stream'); group.add(stream);
  const potSteam = steam(u, { w: 0.2, h: 0.34, n: 2 }), cupSteam = steam(u, { w: 0.18, h: 0.32, n: 2 }); group.add(potSteam, cupSteam);
  const lamp = glow(u, { color: 0xffc888, w: 0.9, h: 0.5 }); lamp.position.copy(L(X, 0.4, -0.05)); group.add(lamp);
  const sm = shadow(u, { w: 0.4, d: 0.24 }); group.add(sm);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), hand = new THREE.Vector3(), tmp = new THREE.Vector3();
  const onTray = (x, y, z, out) => out.set(x * u, y * u, z * u).applyMatrix4(S.tray.matrix);
  const BIG = 1.13; man.group.scale.setScalar(BIG);
  const toMan = (p) => tmp.copy(p).sub(man.group.position).applyAxisAngle(THREE.Object3D.DEFAULT_UP, -man.group.rotation.y).divideScalar(BIG);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const come = ease(v, 0.0, 1.3) - ease(v, 9.25, 10), walk = Math.max(bump(v, 0, 1.3), bump(v, 9.25, 0.75));
    const bow = inOut(v, 1.35, 0.45, 1.85, 0.4), bend = inOut(v, 1.9, 0.6, 9.0, 0.6);
    room.step(v / LOOP);

    man.reset(); man.idle(t, LOOP);
    const z = lerp(-0.27, -0.07, come);
    man.group.position.copy(L(X, floorY(z), z)); man.group.rotation.y = -0.12;
    man.legs(v * 1.7, Math.min(1, walk * 1.6) * 0.7);
    man.lean(0.62 * bow + 0.3 * bend, 0); man.face('smile', 1); man.blink(bump(v, 1.45, 0.45) + bump(v, 5.9, 0.16) + bump(v, 8.4, 0.16));
    const ask1 = inOut(v, 3.35, 0.45, 4.3, 0.4), ask2 = inOut(v, 7.2, 0.5, 9.0, 0.4), pouring = inOut(v, 4.5, 0.5, 6.1, 0.4);
    man.look(-0.06 + 0.04 * ask2 - 0.22 * pouring, -0.12 * bow + 0.06 * (ask1 + ask2) - 0.2 * pouring, 0.3 * ask1 - 0.3 * ask2);

    S.tray.position.copy(L(X - 0.01, lerp(0.39, 0.33, bend) + floorY(z) * 0.5, z + lerp(0.18, 0.36, bend)));
    S.tray.rotation.set(0.24 + 0.14 * bend - 0.1 * bow, 0, 0); S.tray.scale.setScalar(lerp(1.0, 1.32, bend)); S.tray.updateMatrix();
    const rest = [-0.22, 0.002, -0.02], cupAt = [0.03, 0.002, 0.045];
    const lift = inOut(v, 4.45, 0.55, 5.95, 0.5), tip = inOut(v, 4.95, 0.3, 5.75, 0.25);
    S.pot.position.set(lerp(rest[0], cupAt[0] - 0.175, lift) * u, (rest[1] + lerp(0, 0.1, lift) + 0.05 * bump(v, 4.45, 0.55)) * u, lerp(rest[2], cupAt[2], lift) * u);
    S.pot.rotation.z = -0.62 * tip;
    const open = inOut(v, 2.45, 0.4, 3.0, 0.35);
    S.lid.position.copy(S.pot.position).y += 0.126 * u; S.lid.rotation.z = S.pot.rotation.z;
    if (lift > 0.001) S.lid.position.set(S.pot.position.x + Math.sin(-S.pot.rotation.z) * 0.126 * u, S.pot.position.y + Math.cos(S.pot.rotation.z) * 0.126 * u, S.pot.position.z);
    S.lid.position.y += 0.13 * u * open; S.lid.position.x -= 0.02 * u * open; S.lid.rotation.z += 0.5 * open;
    const push = inOut(v, 6.75, 0.45, 9.2, 0.6), turn = inOut(v, 6.35, 0.45, 9.2, 0.6);
    S.cup.position.set(cupAt[0] * u, cupAt[1] * u, (cupAt[2] + 0.07 * push) * u);
    S.cup.rotation.y = lerp(2.5, -0.75, turn);
    const full = ease(v, 5.1, 5.75) * (1 - ease(v, 9.3, 9.7));
    S.tea.visible = full > 0.02; S.tea.scale.setScalar(lerp(0.34, 0.95, full) * 0.054); S.tea.position.y = lerp(0.028, 0.083, full) * u;
    S.plate.position.set(0.225 * u, 0.002 * u, -0.005 * u);

    // the right hand (our left): knob, invitation, pot handle, cup
    onTray(rest[0] - 0.02, 0.165 + 0.13 * open, rest[2], a);                                   // the knob
    const reachLid = inOut(v, 2.1, 0.35, 3.35, 0.3), hold = inOut(v, 4.2, 0.3, 6.25, 0.3), cupK = inOut(v, 6.2, 0.3, 7.15, 0.35);
    hand.copy(L(X - 0.24, 0.42, z + 0.16));
    hand.lerp(a, reachLid * (1 - ask1));
    const sweep = Math.sin((v - (v < 6 ? 3.35 : 7.2)) * 3.4);
    hand.lerp(b.copy(L(X - 0.38 + 0.05 * sweep, 0.64 + 0.02 * sweep, z + 0.24)), Math.max(ask1, ask2));
    b.set(-0.11 * u, 0.075 * u, 0).applyAxisAngle(tmp.set(0, 0, 1), S.pot.rotation.z).add(S.pot.position).applyMatrix4(S.tray.matrix);
    hand.lerp(b, hold);
    hand.lerp(onTray(cupAt[0] - 0.09, 0.07, cupAt[2] + 0.07 * push, b), cupK);
    man.arm('R', toMan(hand).toArray(), 1);
    man.arm('L', toMan(onTray(0.29, -0.035, -0.06, b)).toArray(), 1);
    const ask = Math.max(ask1, ask2);
    onHand(gloveR, man, 'R', [lerp(0.6, -0.95, ask), lerp(0.2, 0.15 + 0.2 * sweep, ask), lerp(0.75, 0.3, ask)], [0, lerp(1, 0.55, ask), lerp(-0.2, 0.85, ask)], 0.015 * u); gloveR.scale.setScalar(1.2 + 0.7 * ask);
    onHand(gloveL, man, 'L', [-0.5, 0, 0.85], [0, -1, 0], 0.012 * u); gloveL.scale.setScalar(1.15);

    const flow = tip > 0.8 && v < 5.8 ? Math.min(1, (tip - 0.8) * 5) : 0;
    stream.visible = flow > 0.02;
    a.set(0.14 * u, 0.122 * u, 0).applyAxisAngle(tmp.set(0, 0, 1), S.pot.rotation.z).add(S.pot.position).applyMatrix4(S.tray.matrix);
    onTray(cupAt[0], lerp(0.03, 0.085, full), cupAt[2], b); stream.span(a, b); stream.scale.x = stream.scale.z = flow || 0.01;
    onTray(S.pot.position.x / u, S.pot.position.y / u + 0.125, S.pot.position.z / u, potSteam.position); potSteam.set(2 * inOut(v, 2.55, 0.35, 4.3, 0.6), (v / LOOP) * 3 % 1);
    onTray(S.cup.position.x / u, 0.09, S.cup.position.z / u, cupSteam.position); cupSteam.set(2 * inOut(v, 5.6, 0.6, 9.1, 0.5), (v / LOOP) * 3 % 1);
    lamp.set(0.14 + 0.1 * bend);
    sm.position.set(man.group.position.x, L(0, floorY(z) + 0.004, 0).y, man.group.position.z); sm.rotation.x = 0.17; sm.set(1);
  } };
}
export const SCENES = { 'q-how-about-tea': make };
