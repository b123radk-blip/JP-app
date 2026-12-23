// 生徒 pupil; student (w1379380): an old school gate on a bright morning. A teacher greets; pupils stream in: two girls
// arm in arm (one reading, steered round the pillar), one on a scooter, a boy running with his tie flying (0..2.8 s). The
// bell swings (2.8), all rush to the gate; the boy drops his cap, comes back, salutes the teacher (3.4..6.2). Hold: pupils
// with satchels crowding the gate, waving (6.2..8.9). They go in and fade (8.9..10); loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { fader, joined } from './scene-kit.js';
import { ground, yard, pillars, school, bell, tree, satchel, sailor, flyTie, cap, book, scooter, farPupil } from './q-lively-pupils-parts.js';

const LOOP = 10, SIZE = 0.97;
const smooth = (k) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

// keys [time, x, z]: where to be when; returns the place, the distance walked, how much walking (k) and which way
function track(keys, v) {
  let dist = 0, [, x, z] = keys[0];
  for (let i = 1; i < keys.length; i++) {
    const [t0] = keys[i - 1], [t1, x1, z1] = keys[i], dx = x1 - x, dz = z1 - z, len = Math.hypot(dx, dz);
    if (v < t1) {
      if (v <= t0) break;
      const f = (v - t0) / (t1 - t0), e = lerp(f, smooth(f), 0.5), k = len > 0.02 ? smooth(t1 === LOOP ? f * 3 : Math.min(f, 1 - f) * 6) : 0;
      return { x: x + dx * e, z: z + dz * e, dist: dist + len * e, k, way: Math.atan2(dx, dz) };
    }
    dist += len; x = x1; z = z1;
  }
  return { x, z, dist, k: 0, way: 0 };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.add(yard(u), pillars(u), school(u), tree(u)); group.add(set); joined(set);
  set.position.copy(L(0, 0, 0));
  const chime = bell(u); chime.position.copy(L(0.93, ground(-0.46) + 0.95, -0.355)); chime.scale.setScalar(1.15); group.add(chime);

  const teacher = toy(u, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'sweater', top: 0xd99a2b, trim: 0xd99a2b, bottom: 0x5a3f55, skirt: true, glasses: true, shoes: 0x5a3426 });
  const girl = (top, hair, hairColor, skin) => {
    const t = toy(u, { age: 'child', hair, hairColor, skin, outfit: 'sweater', top, trim: top, bottom: 0x1d2a52, skirt: true, shoes: 0x3a241c });
    t.group.getObjectByName('torso').add(sailor(u, 0x141d3c), satchel(u, 1)); return t;
  };
  const boy = (hair, hairColor, skin, tie, side) => {
    const t = toy(u, { age: 'child', hair, hairColor, skin, outfit: 'suit', top: 0x223058, bottom: 0x3a4154, tie, shoes: 0x3a241c });
    t.group.getObjectByName('torso').add(satchel(u, side)); return t;
  };
  const reader = girl(0x2c3f74, 'long', 'black', 'light'), friend = girl(0x2c3f74, 'bob', 'chestnut', 'warm');
  const rider = boy('sidepart', 'brown', 'tan', 0x2f8f6a, -1), runner = boy('short', 'black', 'light', 0xf4f4f4, 1);
  const tie = flyTie(u); runner.group.getObjectByName('torso').add(tie); tie.position.set(0, 0.168 * u, 0.082 * u);
  const hat = cap(u); group.add(hat);
  const pages = book(u); reader.group.add(pages);
  const wheels = scooter(u); group.add(wheels);
  const pupils = [reader, friend, rider, runner];
  for (const t of [teacher, ...pupils]) group.add(t.group);
  for (const t of pupils) t.group.scale.setScalar(SIZE);
  const fades = pupils.map((t) => fader(t.group)), fadeBook = [fader(pages), fader(hat), fader(wheels)];
  const far = many(farPupil().map(([g, c]) => [g.scale(u, u, u), c]), 4, 0.3); far.userData.flies = true; group.add(far);

  //   starts, stands in the street ...        bell: into the gate                       the loop's end: into the yard
  const paths = [
    [[0, 1.1, 0.2], [1.6, 0.6, 0.24], [3.1, 0.6, 0.24], [3.9, 0.6, 0.14], [9, 0.6, 0.14], [10, 0.7, -0.2]],
    [[0, 1.34, 0.16], [1.6, 0.84, 0.22], [3.2, 0.84, 0.22], [4.1, 0.83, 0.04], [9, 0.83, 0.04], [10, 0.85, -0.24]],
    [[0, 1.43, 0.26], [0.8, 1.43, 0.26], [2.2, 1.32, 0.26], [3.1, 1.32, 0.26], [4.0, 1.32, 0.12], [9, 1.32, 0.12], [10, 1.1, -0.14]],
    [[0, 1.42, 0.08], [1.0, 1.42, 0.08], [2.4, 1.08, 0.26], [3.0, 1.08, 0.26], [3.9, 1.07, -0.02], [4.2, 1.07, -0.02], [4.8, 1.06, 0.29], [5.6, 1.06, 0.29], [6.3, 1.08, 0.18], [9, 1.08, 0.18], [10, 0.95, -0.18]],
  ];
  const DROP = [1.01, 0.36];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const enter = between(v, 0, 0.4), leave = 1 - between(v, 9.4, 9.95), shown = Math.min(enter, leave);
    const bellK = inOut(v, 2.6, 0.3, 4.0, 0.8);
    chime.rotation.z = Math.sin(v * 9.5) * 0.55 * bellK;

    pupils.forEach((p, i) => {
      p.reset(); p.idle(t + i * 1.7, LOOP);
      const w = track(paths[i], v), y = ground(w.z) + Math.abs(Math.sin(w.dist * 16)) * 0.012 * w.k;
      p.group.position.copy(L(w.x, y, w.z));
      p.group.rotation.y = turn([-0.2, -0.35, -0.3, 0.05][i], w.way, i === 3 && v > 5.5 && v < 9 ? 0 : w.k);
      p.hop(0.035 * u * (i % 2 ? 1 : 0.6) * Math.abs(Math.sin(v * 6 + i * 1.9)) * inOut(v, 6.4, 0.4, 8.8, 0.4));
      p.legs(w.dist / 0.2, w.k); p.blink(bump(v, 1.6 + i * 0.9, 0.18));
      p.face(v > 0.3 && v < 9 && i !== 3 ? 'happy' : 'smile', 1);
      fades[i](shown);
    });

    // two girls arm in arm, the reader's nose in her book until the bell
    const reading = 1 - between(v, 3.0, 3.4);
    const wave = (p, side, k, hz, ph) => p.arm(side, [(side === 'L' ? 1 : -1) * (0.2 + 0.035 * Math.sin(v * hz + ph)) * u, (0.43 + 0.012 * Math.cos(v * hz * 2 + ph)) * u, 0.07 * u], k);
    const hold = (side) => inOut(v, side, 0.35, 8.9, 0.35);
    reader.arm('L', [0.13 * u, 0.235 * u, 0.03 * u], 1);
    reader.arm('R', [-0.05 * u, 0.235 * u, 0.125 * u], reading);
    reader.look(0.4 * inOut(v, 1.5, 0.3, 2.3, 0.3), -0.28 * reading);
    wave(reader, 'R', hold(4.3), 10, 0);
    pages.position.set(-0.012 * u, 0.248 * u, 0.135 * u); pages.rotation.set(-0.5, 0, 0);
    fadeBook[0](shown * reading);
    friend.arm('R', [-0.13 * u, 0.235 * u, 0.02 * u], 1);
    friend.look(-0.5 * inOut(v, 0.7, 0.3, 2.3, 0.4), 0.05);
    friend.arm('L', [0.12 * u, 0.3 * u, 0.12 * u], inOut(v, 1.3, 0.3, 2.2, 0.3));
    wave(friend, 'L', hold(4.4), 10.5, 1);

    // the scooter: rides in, hops off at 2.0, the scooter stays at the kerb
    const riding = 1 - between(v, 2.1, 2.4);
    const s = track(paths[2], Math.min(v, 2.2));
    if (riding > 0) {
      rider.legs(0, 0); rider.group.position.copy(L(s.x, ground(s.z) + 0.062 * riding + 0.09 * bump(v, 2.1, 0.35), s.z));
      rider.group.rotation.y = turn(-1.15, -0.3, 1 - riding);
      rider.arm('L', [0.07 * u, 0.3 * u, 0.12 * u], riding); rider.arm('R', [-0.07 * u, 0.3 * u, 0.12 * u], riding);
    }
    wheels.position.copy(L(s.x + 0.07 * between(v, 2.1, 2.5), ground(0.34), 0.34)); wheels.rotation.y = -1.2; fadeBook[2](shown * (1 - between(v, 3.1, 3.6)));
    wave(rider, 'L', hold(4.2), 9.5, 2);

    // the runner: tie flying, drops his cap, comes back for it, salutes
    const r = track(paths[3], v);
    runner.lean(0.2 * r.k, 0);
    tie.rotation.set(-1.25 * r.k - 0.15 * Math.abs(Math.sin(v * 17)) * r.k, 0, 0.9 * r.k + 0.25 * Math.sin(v * 15) * r.k);
    if (!r.k) runner.arm('R', [-0.2 * u, 0.3 * u, 0.1 * u], 0);
    const bend = inOut(v, 4.75, 0.2, 5.0, 0.25);
    runner.lean(0.2 * r.k + 0.7 * bend, 0); runner.hop(-0.035 * u * bend);
    runner.arm('L', [0.08 * u, 0.06 * u, 0.15 * u], bend);
    const salute = inOut(v, 5.15, 0.2, 5.6, 0.2);
    if (salute > 0) { runner.group.rotation.y = turn(runner.group.rotation.y, -0.75, salute); runner.arm('L', [0.15 * u, 0.42 * u, 0.1 * u], salute); }
    runner.look(0, 0.15 * salute - 0.2 * bend);
    wave(runner, 'R', hold(6.3), 11, 3);

    // the cap: on his head, falls at 3.3, lies, snatched at 4.95, back on
    runner.group.updateMatrixWorld(true); group.updateMatrixWorld(true);
    const worn = group.worldToLocal(runner.head.localToWorld(new THREE.Vector3(0, 0.222 * u, -0.01 * u)));
    const fall = between(v, 3.25, 3.75), up = between(v, 4.95, 5.2), lies = L(DROP[0], ground(DROP[1]) + 0.01, DROP[1]);
    hat.position.copy(worn); hat.rotation.set(-0.08 + 0.3 * runner.head.rotation.x, runner.group.rotation.y, 0); hat.scale.setScalar(SIZE);
    if (fall > 0 && up < 1) {
      const k = up > 0 ? 1 - smooth(up) : smooth(fall);
      hat.position.lerpVectors(worn, lies, k); hat.position.y += 0.05 * u * bump(k, 0, 1);
      hat.rotation.set(-0.08 - 0.2 * k, lerp(runner.group.rotation.y, 0.3, k), 0.5 * wobble(v, 3.7, 0.5, 3) + 6.283 * (up > 0 ? 0 : smooth(fall)));
    }
    fadeBook[1](shown);

    // the teacher by the left pillar greets
    teacher.reset(); teacher.idle(t, LOOP);
    teacher.group.position.copy(L(0.3, ground(0.1), 0.1)); teacher.group.scale.setScalar(0.93); teacher.group.rotation.y = 0.55;
    teacher.face('smile', 1); teacher.blink(bump(v, 3, 0.18) + bump(v, 7.4, 0.18));
    teacher.look(0.25, -0.12);
    teacher.lean(0.2 * (bump(v, 0.6, 1.0) + bump(v, 5.2, 0.8)), 0);
    teacher.arm('L', [(0.2 + 0.03 * Math.sin(v * 8)) * u, 0.62 * u, 0.12 * u], inOut(v, 1.8, 0.3, 2.9, 0.3) + inOut(v, 6.4, 0.4, 9.0, 0.4));

    // more pupils behind, walking in to the school door
    for (let i = 0; i < 4; i++) {
      const f = (v / LOOP + i / 4) % 1, side = i % 2 ? 1 : -1, x = 0.86 + side * (0.2 - 0.13 * f) + 0.03 * rand(i, 2), z = -0.14 - 0.2 * f;
      const p = L(x, ground(z) + 0.012 * Math.abs(Math.sin(v * 9 + i)), z);
      far.set(i, p.x, p.y, p.z, 1.0 * Math.min(1, f * 6, (1 - f) * 6), 0.05 * Math.sin(v * 9 + i));
    }
    far.commit();
  } };
}
export const SCENES = { 'q-lively-pupils': make };
