// コンピュータ computer (w1053350): a 1960s machine hall filled by one computer. Loop 10 s: 0.4-1.2 a small engineer
// throws the big lever; 1.2-2.4 the lamps wake in a wave, the tape reels jerk, the floor trembles; 1.9 ear muffs on;
// 4.2 the answer: one green lamp and a paper strip; 4.8-5.9 a cat walks along the desk pushing a slim laptop;
// 6.2 one tap: the laptop shows the same green answer at once; 6.4-9.0 hold, giant and laptop; 9.0-10 all goes back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { still } from './toy-people-kit.js';
import { glow, rbox, fader } from './scene-kit.js';
import { fy, hall, floor, reel, lever, laptop, cat, muffs, LAMPS, REELS, FRONT, DESK } from './q-room-size-computer-parts.js';
const LOOP = 10, S = 0.66;
const sm = EASE.smooth;
function make(ctx, spec, stage) {
  const u = stage.u, s = u * S, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const room = new THREE.Group(); group.add(room);
  const put = (o, x, y, z) => { add(o, x, y, z); room.add(o); return o; };
  put(floor(u), 0.83, fy(-0.02), -0.02);
  put(hall(u), 0, 0, 0);
  const reels = REELS.map(([x, y]) => put(reel(u), x, y, FRONT + 0.008));
  const lamps = [0xffb52e, 0x4dff8a].map((c) => {
    const list = LAMPS.filter((l) => (l[3] ? 0x4dff8a : 0xffb52e) === c), d = many([[new THREE.SphereGeometry(0.0125 * u, 10, 8), c]], list.length, 0.95);
    room.add(d); return { d, list };
  });
  const lv = put(lever(u), 0.22, fy(0.02) + 0.265, 0.075);
  const { top, z: dz } = DESK;
  // the answer: the green lamp on its post, and the dot on the round screen
  const green = new THREE.Mesh(new THREE.SphereGeometry(0.036 * u, 24, 16), new THREE.MeshBasicMaterial({ color: 0x1d4a2a })); put(green, 0.99, top + 0.222, dz - 0.06);
  const halo = put(glow(u, { color: 0x50ff90, w: 0.22 }), 0.99, top + 0.222, dz - 0.02);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.036 * u, 32), new THREE.MeshBasicMaterial({ color: 0x0b2a18 })); put(dot, 1.135, top + 0.092, dz + 0.034);
  const paper = still(u, Array.from({ length: 5 }, (_, i) => {
    const k = i % 2 ? 1 : -1, fold = [[rbox(0.125, 0.036, 0.004, 0.0015, 1), i % 2 ? 0xd4d0c2 : 0xfdfbf4], ...[-0.052, 0.052].map((x) => [new THREE.CircleGeometry(0.004, 8).translate(x, 0, 0.0025), 0x6a6e74])];
    return fold.map(([geo, c]) => [geo.rotateZ(k * 0.36).translate(0, -0.022 - i * 0.043, i * 0.012), c]);
  }).flat(), 'paper', { glow: 0.4 });
  put(paper, 1.375, fy(0.12) + 0.212, 0.175);
  const strip = still(u, [[rbox(0.036, 0.17, 0.003, 0.001, 1).translate(0, -0.085, 0), 0xfbf6e4], ...[0.03, 0.06, 0.1, 0.12].map((y, i) => [new THREE.CircleGeometry(0.0055, 10).translate(i % 2 ? 0.007 : -0.006, -y, 0.002), 0x3a3a3a])], 'strip', { glow: 0.45 });
  put(strip, 0.487, top - 0.004, dz + 0.108);

  const man = toy(s, { age: 'adult', hair: 'sidepart', hairColor: 'grey', outfit: 'suit', top: 0xf6f6f2, bottom: 0x3a3f4a, tie: 0x20242c, glasses: true, mustache: true });
  group.add(man.group);
  const coat = still(s, [[new THREE.CylinderGeometry(0.1, 0.122, 0.15, 24, 1, true).scale(1, 1, 0.72), 0xf6f6f2]], 'coat', { glow: 0.3 });
  coat.position.y = (man.dims.hip - 0.035 * s); man.group.add(coat);
  const bow = still(s, [-1, 1].map((k) => [new THREE.ConeGeometry(0.022, 0.045, 14).rotateZ(k * Math.PI / 2).translate(k * 0.022, 0, 0), 0xb01e28]), 'bow-tie', { glow: 0.3 });
  bow.position.set(0, man.dims.neck - 0.015 * s, 0.082 * s); man.group.add(bow);
  const ear = muffs(s, man.dims.headR / s); man.head.add(ear);
  const top2 = laptop(u), puss = cat(u); group.add(top2, puss); top2.scale.setScalar(1.14);
  const fLap = fader(top2), fCat = fader(puss);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const pull = sm(between(v, 0.75, 1.15)) - sm(between(v, 9.2, 9.7));
    const power = sm(between(v, 1.1, 1.5)) * (1 - sm(between(v, 9.3, 9.8)));
    // lamps: a slow wave that spreads from the lever's side, soft on and off
    for (const { d, list } of lamps) {
      list.forEach(([x, y, z, , col, row], i) => {
        const wake = sm(between(v, 1.15 + col * 0.03, 1.45 + col * 0.03)) * (1 - sm(between(v, 9.3, 9.8)));
        const k = wake * (0.35 + 0.65 * sm(0.5 + 0.75 * Math.sin(2 * Math.PI * (v * 0.8 - col * 0.09 - row * 0.17))));
        const p = L(x, y, z); d.set(i, p.x, p.y, p.z, k, 0);
      });
      d.commit();
    }
    // tape reels jerk forward and back: whole turns over the loop
    const hop = (at, a) => a * EASE.out(between(v, at, at + 0.22));
    let turn = 0;
    [[1.4, 2.4], [1.9, 1.6], [2.4, -1.1], [2.9, 2.8], [3.5, -1.8], [4.0, 2.2], [6.8, 1.4], [7.4, -0.9], [8.1, 1.9], [8.8, -0.6]].forEach(([at, a]) => { turn += hop(at, a); });
    turn += (Math.PI * 4 - 7.9) * sm(between(v, 9.2, 9.75));
    reels.forEach((r, i) => { r.rotation.z = (i % 2 ? -1 : 1) * turn * (i < 2 ? 1 : 1) + i; });
    room.position.y = Math.sin(v * 38) * 0.0035 * u * inOut(v, 1.3, 0.4, 3.8, 0.4);

    // the engineer
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(0.345, fy(0.14), 0.14));
    const toDesk = sm(between(v, 4.3, 4.7)) - sm(between(v, 9.1, 9.6)), toLap = sm(between(v, 6.3, 6.8)) - sm(between(v, 9.1, 9.5));
    man.group.rotation.y = lerp(-0.85, 0.45, toDesk);
    const a = lerp(0.15, 1.75, pull), knob = L(0.22, fy(0.02) + 0.265 + 0.14 * Math.cos(a), 0.075 + 0.14 * Math.sin(a));
    lv.rotation.x = a;
    man.group.updateMatrix(); const local = (p) => p.clone().applyMatrix4(man.group.matrix.clone().invert());
    const grab = inOut(v, 0.3, 0.4, 1.3, 0.3) + inOut(v, 9.05, 0.2, 9.75, 0.2);
    if (grab > 0.01) man.arm('R', local(knob), Math.min(1, grab));
    const on = sm(between(v, 1.6, 2.1)) - sm(between(v, 9.0, 9.4)), lift = inOut(v, 1.55, 0.25, 2.05, 0.25);
    if (lift > 0.01) for (const [side, x] of [['R', -0.16], ['L', 0.16]]) man.arm(side, [x * s, man.dims.neck + 0.13 * s, 0.06 * s], lift);
    const take = inOut(v, 4.55, 0.35, 5.9, 0.4);
    if (take > 0.01) man.arm('L', local(L(0.487, top - 0.07, dz + 0.125)), take);
    ear.visible = v > 1.55 && v < 9.45;
    ear.position.set(0, man.dims.headY + (1 - sm(between(v, 1.55, 1.95))) * 0.12 * s + sm(between(v, 9.0, 9.4)) * 0.12 * s, 0);
    ear.scale.setScalar(on > 0.01 ? 1 : 0.8);
    man.face(v > 4.5 ? 'smile' : 'neutral', 1); man.blink(bump(v, 3.2, 0.2) + bump(v, 7.6, 0.2));
    man.look(lerp(lerp(-0.1, 0.3, between(v, 4.3, 4.7) * toDesk), 0.25, toLap), lerp(0.22 * power, -0.2, Math.max(take, toLap)) + bump(v, 6.6, 0.35) * -0.18 + bump(v, 7.0, 0.35) * -0.18, 0);

    green.material.color.setHex(0x1d4a2a).lerp(new THREE.Color(0x63ff9a), sm(between(v, 4.2, 4.5)) * power);
    halo.set(0.85 * sm(between(v, 4.2, 4.5)) * power, 0);
    dot.material.color.setHex(0x0b2a18).lerp(new THREE.Color(0x4dff8a), sm(between(v, 4.2, 4.5)) * power);
    paper.scale.y = 0.12 + 0.88 * (sm(between(v, 1.8, 4.4)) - sm(between(v, 9.2, 9.8)));
    const out = sm(between(v, 4.25, 4.8)) - sm(between(v, 9.2, 9.7));
    strip.visible = out > 0.02; strip.scale.y = out;

    // the cat brings the laptop along the desk, taps a key, sits by it
    const come = sm(between(v, 4.8, 5.9)), there = between(v, 4.85, 5.2) * (1 - between(v, 9.05, 9.5)), x = lerp(1.95, 0.685, come);
    fLap(there); fCat(there);
    top2.position.copy(L(x, top + 0.001, dz + 0.065)); top2.rotation.y = 0.14;
    // after the tap it hops over to the printer and leaves the keyboards clear
    const hop2 = sm(between(v, 6.45, 7.1));
    puss.position.copy(L(lerp(x + 0.235, 1.37, hop2), lerp(top, fy(0.1) + 0.2, hop2) + Math.sin(Math.PI * hop2) * 0.2, lerp(dz + 0.02, 0.085, hop2)));
    const { head, legs, paw } = puss.userData, moving = Math.sin(Math.PI * between(v, 4.8, 5.9));
    legs.forEach((m, i) => { m.rotation.z = Math.sin(v * 13 + i * Math.PI) * 0.5 * Math.min(1, moving * 2); });
    head.rotation.set(-bump(v, 6.0, 0.45) * 0.2, -0.25, sm(between(v, 7.1, 7.5)) * 0.16 * (1 - between(v, 8.8, 9.1)));
    const tap = inOut(v, 5.9, 0.25, 6.3, 0.3);
    paw.position.set(lerp(-0.01, -0.09, tap) * u, (lerp(0.06, 0.085, tap) - bump(v, 6.12, 0.18) * 0.04) * u, 0.05 * u);
    paw.rotation.z = tap * 0.25; paw.visible = tap > 0.02;
    top2.userData.on.visible = v > 6.2 && there > 0.01;
  } };
}
export const SCENES = { 'q-room-size-computer': make };
