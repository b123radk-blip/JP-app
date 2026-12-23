// クラス class (w1044070): このクラスは学生が少ないです. A sunny classroom with ten desks and only four students. 10 s:
// 0.2..1.5 the teacher chalks the fish's last line; 1.6 she turns, points to it and asks; 3.3 all four arms shoot up (held to
// 5.6); she nods to the one in the middle, he stands, spreads his arms and wriggles like a fish; the others clap; he sits.
import * as THREE from 'three';
import { acts, timeline, inOut, bump } from './timeline.js';
import { places } from './helpers.js';
import { toy } from './toy-people.js';
import { G } from '../pieces/shape-kit.js';
import { still } from './toy-people-kit.js';
import { glow } from './scene-kit.js';
import { floor, wall, lastLine, furniture, book, teacherDesk, floorY, DESK, FISH } from './q-small-class-parts.js';

const LOOP = 10, TAU = Math.PI * 2, SS = 0.64, TS = 0.73, YAW = 0.34;
const sm = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const Y = new THREE.Vector3(0, 1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = new THREE.Group(); room.name = 'classroom'; room.position.copy(L(0, 0, 0)); room.scale.setScalar(u); group.add(room);
  room.add(floor(), wall());
  const line = lastLine(); room.add(line);
  const sunny = glow(1, { color: 0xfff0b8, w: 0.8, h: 0.6, power: 1.6 }); sunny.position.set(0.45, 0.62, -0.34); room.add(sunny);

  // ten desks: three in front, four in the middle, three at the back; students at four of them
  const rows = [[0.21, [0.2, 0.4, 0.61, 0.85]], [-0.03, [0.27, 0.53, 0.79]], [-0.27, [0.27, 0.6, 0.91]]];
  const stations = rows.flatMap(([z, xs]) => xs.map((x) => ({ x, z, yaw: YAW, s: SS })));
  room.add(furniture(stations));
  const who = [
    { at: 4, hand: 'R', hair: 'ponytail', hairColor: 'black', outfit: 'tee', top: 0xe8546a, skin: 'light', cover: 0x3a6ac0 },
    { at: 8, hand: 'R', hair: 'short', hairColor: 'brown', outfit: 'sweater', top: 0x3a9a6a, skin: 'tan', cover: 0xc85040 },
    { at: 2, hand: 'R', hair: 'sidepart', hairColor: 'black', outfit: 'sweater', top: 0xf0a830, skin: 'warm', cover: 0x6a4a9a },
    { at: 3, hand: 'R', hair: 'bob', hairColor: 'chestnut', outfit: 'tee', top: 0x4a7ad8, skin: 'brown', cover: 0x3a8a70 },
  ];
  const kids = who.map((w, i) => {
    const st = stations[w.at], t = toy(SS, { age: 'adult', hair: w.hair, hairColor: w.hairColor, outfit: w.outfit, top: w.top, skin: w.skin });
    const g = new THREE.Group(); g.name = 'station'; g.position.set(st.x, floorY(st.z), st.z); g.rotation.y = st.yaw; g.add(t.group); room.add(g);
    const b = book(w.cover); b.position.set(0, DESK.y * SS, (DESK.z - 0.01) * SS); b.scale.setScalar(SS * 1.25); b.rotation.y = Math.PI; g.add(b);
    return { ...w, t, i, x: st.x, z: st.z };
  });
  const ms = kids[2];                                          // the one in the middle of the room

  const teacher = toy(TS, { age: 'adult', hair: 'bun', hairColor: 'auburn', glasses: 0x3a2a30, outfit: 'sweater', top: 0x9a4a7a, bottom: 0x3a3a52, skin: 'light' });
  const T0 = new THREE.Vector3(1.235, floorY(-0.27), -0.27); teacher.group.position.copy(T0); room.add(teacher.group);
  const stick = still(1, [[G.capsule(0.007, 0.028, 0, 0, 0), 0xffffff]], 'chalk-stick', { glow: 0.6 }); room.add(stick);
  const desk = teacherDesk(); desk.position.set(1.29, floorY(0.1), 0.1); desk.rotation.y = -0.25; room.add(desk);

  const v3 = new THREE.Vector3(), own = (x, y, z, rot) => v3.set(x, y, z).sub(T0).applyAxisAngle(Y, -rot);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { draw: [0.35, 1.05, 'linear'], turn: [1.55, 0.6], back: [8.75, 0.8] });
    sunny.set(0.2);
    const face = T.turn - T.back, rot = -2.55 + (2.55 - 0.55) * face;
    teacher.reset(); teacher.idle(t, LOOP); teacher.group.rotation.y = rot;
    teacher.face('smile', 1); teacher.blink(bump(v, 1.9, 0.2) + bump(v, 6.4, 0.2));
    // chalk: the hand follows the line
    const drawing = inOut(v, 0.0, 0.3, 1.45, 0.35), hy = FISH.y + 0.048 - 0.096 * T.draw;
    teacher.arm('L', own(FISH.x + 0.128, hy - 0.005, FISH.z + 0.035, rot), Math.max(drawing, sm((v - 9.4) / 0.6)));
    line.geometry.setDrawRange(0, Math.round(line.geometry.index.count / 6 * T.draw) * 6);
    line.material.opacity = 1 - sm((v - 9.0) / 0.6); line.visible = T.draw > 0 && line.material.opacity > 0.01;
    // points back at the fish, asks the class, nods to the one in the middle and shows him the floor
    const point = inOut(v, 1.9, 0.45, 2.75, 0.35), ask = inOut(v, 2.8, 0.35, 3.5, 0.45), give = inOut(v, 5.25, 0.35, 6.1, 0.4);
    if (point > 0) teacher.arm('R', own(FISH.x + 0.11, FISH.y + 0.01, FISH.z + 0.05, rot), point);
    else if (give > 0) teacher.arm('R', [-0.17 * TS, 0.45 * TS, 0.2 * TS], give);
    else { teacher.arm('R', [-0.2 * TS, 0.45 * TS, 0.14 * TS], ask); }
    teacher.arm('L', point > 0 || v > 9.3 || v < 1.8 ? own(FISH.x + 0.128, hy - 0.005, FISH.z + 0.035, rot) : [0.2 * TS, 0.45 * TS, 0.14 * TS], Math.max(drawing, sm((v - 9.4) / 0.6), ask));
    teacher.look(0.25 * point - 0.15 * ask - 0.1 * give, -0.22 * bump(v, 5.3, 0.45) - 0.15 * bump(v, 5.75, 0.35), 0);
    stick.visible = drawing > 0.5 || v > 9.7;
    stick.position.copy(teacher.handPos('L')).applyAxisAngle(Y, rot).add(T0); stick.position.z -= 0.028; stick.rotation.z = 0.8;

    const stand = inOut(v, 5.8, 0.55, 8.35, 0.55), fish = inOut(v, 6.25, 0.35, 7.7, 0.35), wig = Math.sin((v - 6.25) * TAU * 1.5);
    for (const k of kids) {
      const { t: p, i } = k, me = k === ms, s = SS;
      p.reset(); p.idle(t + i * 1.7, LOOP); p.sit(me ? 1 - stand : 1);
      p.face('smile', 1); p.blink(bump(v, 1.2 + i * 0.55, 0.2) + bump(v, 6.9 + i * 0.4, 0.2));
      const up = inOut(v, 3.3 + i * 0.05, 0.3, me ? 5.75 : 5.45 + i * 0.04, 0.4, 'smooth');
      const clap = me ? 0 : inOut(v, 7.45, 0.35, 8.55, 0.45), beat = Math.abs(Math.sin((v - 7.45) * TAU * 1.9));
      const sgn = k.hand === 'L' ? 1 : -1, watch = sm((v - 1.7) / 0.6) * (1 - sm((v - 9.0) / 0.7));
      const toMe = me ? 0 : inOut(v, 5.8, 0.5, 8.5, 0.5);
      for (const [side, q] of [['L', 1], ['R', -1]]) {
        const raised = q === sgn ? up : 0;
        let x = q * 0.075, y = DESK.y + 0.025, z = 0.14, w = 1;
        if (raised > 0) { x = q * (0.075 + 0.2 * raised); y += (0.82 - y) * raised; z -= 0.07 * raised; }
        if (clap > 0) { x += (q * (0.014 + 0.05 * beat) - x) * clap; y += (0.43 - y) * clap; z += (0.15 - z) * clap; }
        if (me && stand > 0) {
          x += (q * 0.12 - x) * stand; y += (0.4 - y) * stand; z += (0.07 - z) * stand;
          x += (q * 0.28 - x) * fish; y += (0.41 + q * 0.07 * wig - y) * fish; z += (0.05 + 0.04 * Math.cos((v - 6.25) * TAU * 1.5) - z) * fish;
          w = 1;
        }
        p.arm(side, [x * s, y * s, z * s], w);
      }
      if (me) {
        p.group.rotation.y = -YAW * fish; p.group.position.set(0.02 * wig * fish - 0.05 * stand, (0.055 + 0.012 * Math.cos((v - 6.25) * TAU * 3)) * fish, 0.035 * stand);
        p.lean(0, 0.22 * wig * fish); p.look(0.3 * watch * (1 - fish) , -0.2 * (1 - watch), -0.14 * wig * fish);
      } else {
        p.lean(0.05 * (1 - watch), 0);
        p.look(0.24 * watch - (k.x > ms.x ? 0.7 : -0.45) * toMe, -0.28 * (1 - watch) + 0.05 * up);
      }
    }
  } };
}
export const SCENES = { 'q-small-class': make };
